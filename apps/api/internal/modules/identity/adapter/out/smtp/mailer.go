package smtp

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"net"
	"net/mail"
	"net/smtp"
	"time"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Mailer struct{ Addr, From, Username, Password string }

func (m Mailer) Validate() error {
	from, err := mail.ParseAddress(m.From)
	if err != nil || from.Address != m.From {
		return errors.New("invalid SMTP_FROM")
	}
	host, port, err := net.SplitHostPort(m.Addr)
	if err != nil || host == "" || port == "" {
		return errors.New("invalid SMTP_ADDR")
	}
	if (m.Username == "") != (m.Password == "") {
		return errors.New("SMTP_USER and SMTP_PASSWORD must be supplied together")
	}
	return nil
}

// Never send credentials or a code on a plaintext connection except to a local mail catcher.
func (m Mailer) SendCode(ctx context.Context, to, purpose, code string) error {
	host, _, _ := net.SplitHostPort(m.Addr)
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	conn, err := new(net.Dialer).DialContext(ctx, "tcp", m.Addr)
	if err != nil {
		return err
	}
	defer conn.Close()
	deadline, _ := ctx.Deadline()
	if err = conn.SetDeadline(deadline); err != nil {
		return err
	}
	c, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	defer c.Close()
	if ok, _ := c.Extension("STARTTLS"); ok {
		if err = c.StartTLS(&tls.Config{ServerName: host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	} else if !net.ParseIP(host).IsLoopback() || m.Username != "" {
		return errors.New("SMTP requires STARTTLS")
	}
	if m.Username != "" {
		if err = c.Auth(smtp.PlainAuth("", m.Username, m.Password, host)); err != nil {
			return err
		}
	}
	if err = c.Mail(m.From); err != nil {
		return err
	}
	if err = c.Rcpt(to); err != nil {
		return err
	}
	w, err := c.Data()
	if err != nil {
		return err
	}
	action := "xác nhận đăng ký"
	if purpose == domain.Reset {
		action = "đặt lại mật khẩu"
	}
	_, err = fmt.Fprintf(w, "From: %s\r\nTo: %s\r\nSubject: Olympic Platform - OTP\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\nMã %s của bạn là %s. Mã chỉ có hiệu lực trong 10 phút. Không chia sẻ mã này. Nếu bạn không yêu cầu, hãy bỏ qua thư.\r\n", m.From, to, action, code)
	if err != nil {
		return err
	}
	return w.Close()
}
