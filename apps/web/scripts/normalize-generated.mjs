import { readFileSync, writeFileSync } from 'node:fs'

// Orval appends extra blank lines at EOF in split mode.
const client = 'src/generated/olympic.ts'
writeFileSync(client, `${readFileSync(client, 'utf8').trimEnd()}\n`)
