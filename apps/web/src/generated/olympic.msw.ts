import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  PathParams,
  RequestHandlerOptions
} from 'msw';

import {
  Role
} from './model';
import type {
  AcceptedResponse,
  AdminOverview,
  AssignRoleBody,
  CommunityNotice,
  CommunitySidebar,
  ContestDraft,
  ContestEnrollment,
  ContestList,
  Credentials,
  DailyPractice,
  EmptyBody,
  ExamAppeals,
  ExamBoard,
  ExamDraft,
  ExamGrade,
  ExamPublication,
  ExamResponse,
  ExamRoom,
  FeedPost,
  ForgotPasswordBody,
  GoogleAuthorization,
  GoogleAuthorizationInput,
  GoogleChallenge,
  GoogleCredential,
  GoogleLink,
  HonorAward,
  HonorClaim,
  HonorClaimInput,
  HonorCollection,
  HonorEquipment,
  HonorEvidence,
  HonorRanking,
  HonorRecord,
  HonorReview,
  HonorTag,
  HonorTeam,
  HonorTransaction,
  LearningReceipt,
  LecturerApplication,
  LecturerDecision,
  LecturerRequest,
  ListUsers200,
  LoginProviders,
  NewComment,
  NewReport,
  OwnMembership,
  PostDraft,
  PostOptions,
  PostReaction,
  PostReceipt,
  PostReport,
  PracticeCatalog,
  PracticeFeedback,
  PracticeInput,
  PracticeSet,
  PracticeSetDraft,
  ProfileEdit,
  PublicProfile,
  QuestionDraft,
  QuestionList,
  QuestionPage,
  QuestionReview,
  RegisterBody,
  ReportDecision,
  ResetPasswordBody,
  RosterVisibility,
  SavePracticeSet,
  SessionResponse,
  SetList,
  StandingPage,
  StartGoogleSignInBody,
  SubmissionAppeal,
  TeamChange,
  TeamDirectory,
  UnlinkGoogleBody,
  UserResponse,
  VerifyEmailBody
} from './model';


export const getRegisterResponseMock = (): AcceptedResponse => ({})

export const getVerifyEmailResponseMock = (overrideResponse: Partial<Extract<SessionResponse, object>> = {}): SessionResponse => ({accessToken: faker.string.alpha({length: {min: 10, max: 20}}), tokenType: "Bearer", expiresIn: 900, user: {id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role))}, ...overrideResponse})

export const getLoginResponseMock = (overrideResponse: Partial<Extract<SessionResponse, object>> = {}): SessionResponse => ({accessToken: faker.string.alpha({length: {min: 10, max: 20}}), tokenType: "Bearer", expiresIn: 900, user: {id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role))}, ...overrideResponse})

export const getForgotPasswordResponseMock = (): AcceptedResponse => ({})

export const getRefreshSessionResponseMock = (overrideResponse: Partial<Extract<SessionResponse, object>> = {}): SessionResponse => ({accessToken: faker.string.alpha({length: {min: 10, max: 20}}), tokenType: "Bearer", expiresIn: 900, user: {id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role))}, ...overrideResponse})

export const getGetCurrentUserResponseMock = (overrideResponse: Partial<Extract<UserResponse, object>> = {}): UserResponse => ({id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role)), ...overrideResponse})

export const getListUsersResponseMock = (overrideResponse: Partial<Extract<ListUsers200, object>> = {}): ListUsers200 => ({users: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role))})), ...overrideResponse})

export const getAssignRoleResponseMock = (overrideResponse: Partial<Extract<UserResponse, object>> = {}): UserResponse => ({id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role)), ...overrideResponse})

export const getAdminOverviewResponseMock = (overrideResponse: Partial<Extract<AdminOverview, object>> = {}): AdminOverview => ({roles: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({role: faker.helpers.arrayElement(Object.values(Role)), count: faker.number.int()})), schools: faker.number.int(), pending: faker.number.int(), newAccounts: faker.number.int(), changes: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), actor: faker.string.alpha({length: {min: 10, max: 20}}), target: faker.string.alpha({length: {min: 10, max: 20}}), previousRole: faker.helpers.arrayElement(Object.values(Role)), role: faker.helpers.arrayElement(Object.values(Role)), previousSchool: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), changedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', reason: faker.string.alpha({length: {min: 10, max: 20}})})), ...overrideResponse})

export const getGetAvatarResponseMock = (): Blob => (new Blob([new Uint8Array(faker.number.int({ min: 1, max: 64 }))]))

export const getMarkAllNotificationsSeenResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListPostsResponseMock = (overrideResponse?: FeedPost[]): FeedPost[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), author: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()}, team: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, award: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, set: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), subject: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), body: faker.string.alpha({length: {min: 10, max: 20}}), createdAt: faker.string.alpha({length: {min: 10, max: 20}}), likes: faker.number.int(), commentCount: faker.number.int(), liked: faker.datatype.boolean(), saved: faker.datatype.boolean(), hidden: faker.datatype.boolean(), comments: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), author: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()}, body: faker.string.alpha({length: {min: 10, max: 20}}), createdAt: faker.string.alpha({length: {min: 10, max: 20}}), hidden: faker.datatype.boolean()}))})))

export const getPublishPostResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReadPostResponseMock = (overrideResponse: Partial<Extract<FeedPost, object>> = {}): FeedPost => ({id: faker.string.alpha({length: {min: 10, max: 20}}), author: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()}, team: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, award: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, set: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), subject: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), body: faker.string.alpha({length: {min: 10, max: 20}}), createdAt: faker.string.alpha({length: {min: 10, max: 20}}), likes: faker.number.int(), commentCount: faker.number.int(), liked: faker.datatype.boolean(), saved: faker.datatype.boolean(), hidden: faker.datatype.boolean(), comments: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), author: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()}, body: faker.string.alpha({length: {min: 10, max: 20}}), createdAt: faker.string.alpha({length: {min: 10, max: 20}}), hidden: faker.datatype.boolean()})), ...overrideResponse})

export const getPostOptionsResponseMock = (overrideResponse: Partial<Extract<PostOptions, object>> = {}): PostOptions => ({sets: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), awards: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), ...overrideResponse})

export const getSetReactionResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getAddCommentResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getDeleteCommentResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReportPostResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListReportsResponseMock = (overrideResponse?: PostReport[]): PostReport[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), sender: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), postId: faker.string.alpha({length: {min: 10, max: 20}}), commentId: faker.string.alpha({length: {min: 10, max: 20}}), reason: faker.string.alpha({length: {min: 10, max: 20}}), createdAt: faker.string.alpha({length: {min: 10, max: 20}}), decision: faker.string.alpha({length: {min: 10, max: 20}}), actor: faker.string.alpha({length: {min: 10, max: 20}}), resolvedAt: faker.string.alpha({length: {min: 10, max: 20}}), hidden: faker.datatype.boolean()})))

export const getResolveReportResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getCommunityNoticesResponseMock = (overrideResponse?: CommunityNotice[]): CommunityNotice[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), message: faker.string.alpha({length: {min: 10, max: 20}}), route: faker.string.alpha({length: {min: 10, max: 20}}), seen: faker.datatype.boolean(), createdAt: faker.string.alpha({length: {min: 10, max: 20}})})))

export const getMarkNoticeSeenResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReadProfileResponseMock = (overrideResponse: Partial<Extract<PublicProfile, object>> = {}): PublicProfile => ({cover: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), dailyGoal: faker.helpers.arrayElement([faker.number.int({min: 1, max: 50}), undefined]), streak: faker.helpers.arrayElement([faker.number.int(), undefined]), practicedToday: faker.helpers.arrayElement([faker.number.int(), undefined]), person: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()}, faculty: faker.string.alpha({length: {min: 10, max: 20}}), bio: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), badges: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), honor: faker.number.int(), xp: faker.number.int(), ratings: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({subject: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.number.int()})), awards: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), results: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.number.float({fractionDigits: 2}), rank: faker.number.int()})), legalName: faker.string.alpha({length: {min: 10, max: 20}}), renameAfter: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getEditProfileResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getCommunitySidebarResponseMock = (overrideResponse: Partial<Extract<CommunitySidebar, object>> = {}): CommunitySidebar => ({contest: {id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, opensAt: faker.string.alpha({length: {min: 10, max: 20}}), leaders: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), rating: faker.number.int()})), ...overrideResponse})

export const getManageTeamsResponseMock = (overrideResponse: Partial<Extract<TeamDirectory, object>> = {}): TeamDirectory => ({teams: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), captainId: faker.string.alpha({length: {min: 10, max: 20}}), memberIds: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), setIds: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), revision: faker.number.int()})), people: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), captain: faker.datatype.boolean()})), sets: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), ...overrideResponse})

export const getSaveTeamResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getMyMembershipsResponseMock = (overrideResponse?: OwnMembership[]): OwnMembership[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), visible: faker.datatype.boolean(), captain: faker.datatype.boolean()})))

export const getShowMembershipResponseMock = (overrideResponse: Partial<Extract<PostReceipt, object>> = {}): PostReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getGetLoginProvidersResponseMock = (overrideResponse: Partial<Extract<LoginProviders, object>> = {}): LoginProviders => ({googleClientId: faker.string.alpha({length: {min: 10, max: 20}}), googleRedirect: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), ...overrideResponse})

export const getAuthorizeGoogleResponseMock = (overrideResponse: Partial<Extract<GoogleAuthorization, object>> = {}): GoogleAuthorization => ({authorizationUrl: faker.internet.url(), ...overrideResponse})

export const getStartGoogleSignInResponseMock = (overrideResponse: Partial<Extract<GoogleChallenge, object>> = {}): GoogleChallenge => ({nonce: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getLoginWithGoogleResponseMock = (overrideResponse: Partial<Extract<SessionResponse, object>> = {}): SessionResponse => ({accessToken: faker.string.alpha({length: {min: 10, max: 20}}), tokenType: "Bearer", expiresIn: 900, user: {id: faker.string.uuid(), email: faker.internet.email(), displayName: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement(Object.values(Role))}, ...overrideResponse})

export const getGetGoogleLinkResponseMock = (overrideResponse: Partial<Extract<GoogleLink, object>> = {}): GoogleLink => ({linked: faker.datatype.boolean(), ...overrideResponse})

export const getListHonorsResponseMock = (overrideResponse?: HonorAward[]): HonorAward[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), event: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), year: faker.number.int(), organizer: faker.string.alpha({length: {min: 10, max: 20}}), category: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), ownerId: faker.string.alpha({length: {min: 10, max: 20}}), ownerName: faker.string.alpha({length: {min: 10, max: 20}}), teamId: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), prize: faker.string.alpha({length: {min: 10, max: 20}}), memberIds: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), consent: faker.string.alpha({length: {min: 10, max: 20}}), postId: faker.string.alpha({length: {min: 10, max: 20}})})))

export const getGetHonorResponseMock = (overrideResponse: Partial<Extract<HonorAward, object>> = {}): HonorAward => ({id: faker.string.alpha({length: {min: 10, max: 20}}), event: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), year: faker.number.int(), organizer: faker.string.alpha({length: {min: 10, max: 20}}), category: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), ownerId: faker.string.alpha({length: {min: 10, max: 20}}), ownerName: faker.string.alpha({length: {min: 10, max: 20}}), teamId: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), prize: faker.string.alpha({length: {min: 10, max: 20}}), memberIds: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), consent: faker.string.alpha({length: {min: 10, max: 20}}), postId: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getRespondHonorTagResponseMock = (overrideResponse: Partial<Extract<HonorRecord, object>> = {}): HonorRecord => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListHonorTeamsResponseMock = (overrideResponse?: HonorTeam[]): HonorTeam[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), captain: {avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), setIds: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), joined: faker.datatype.boolean()})))

export const getListHonorClaimsResponseMock = (overrideResponse?: HonorClaim[]): HonorClaim[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), event: faker.string.alpha({length: {min: 10, max: 20}}), year: faker.number.int(), subject: faker.string.alpha({length: {min: 10, max: 20}}), organizer: faker.string.alpha({length: {min: 10, max: 20}}), category: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), prize: faker.string.alpha({length: {min: 10, max: 20}}), recipient: faker.string.alpha({length: {min: 10, max: 20}}), teamId: faker.string.alpha({length: {min: 10, max: 20}}), members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), status: faker.string.alpha({length: {min: 10, max: 20}}), revision: faker.string.alpha({length: {min: 10, max: 20}}), reason: faker.string.alpha({length: {min: 10, max: 20}}), reviewer: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), reviewed: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), author: faker.string.alpha({length: {min: 10, max: 20}}), awardId: faker.string.alpha({length: {min: 10, max: 20}}), points: faker.number.int(), duplicates: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), history: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}})))})))

export const getSubmitHonorClaimResponseMock = (overrideResponse: Partial<Extract<HonorRecord, object>> = {}): HonorRecord => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReviewQueueResponseMock = (overrideResponse?: HonorClaim[]): HonorClaim[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), event: faker.string.alpha({length: {min: 10, max: 20}}), year: faker.number.int(), subject: faker.string.alpha({length: {min: 10, max: 20}}), organizer: faker.string.alpha({length: {min: 10, max: 20}}), category: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), prize: faker.string.alpha({length: {min: 10, max: 20}}), recipient: faker.string.alpha({length: {min: 10, max: 20}}), teamId: faker.string.alpha({length: {min: 10, max: 20}}), members: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})})), status: faker.string.alpha({length: {min: 10, max: 20}}), revision: faker.string.alpha({length: {min: 10, max: 20}}), reason: faker.string.alpha({length: {min: 10, max: 20}}), reviewer: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), reviewed: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), author: faker.string.alpha({length: {min: 10, max: 20}}), awardId: faker.string.alpha({length: {min: 10, max: 20}}), points: faker.number.int(), duplicates: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), history: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}})))})))

export const getGetHonorEvidenceResponseMock = (overrideResponse: Partial<Extract<HonorEvidence, object>> = {}): HonorEvidence => ({evidence: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReviewHonorClaimResponseMock = (overrideResponse: Partial<Extract<HonorRecord, object>> = {}): HonorRecord => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getGetIndividualStandingsResponseMock = (overrideResponse: Partial<Extract<StandingPage, object>> = {}): StandingPage => ({items: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), avatar: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.number.int(), delta: faker.number.int(), rank: faker.number.int()})), schools: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), total: faker.number.int(), page: faker.number.int(), size: faker.number.int(), self: faker.helpers.arrayElement([{rank: faker.number.int(), score: faker.number.int(), gap: faker.number.int(), page: faker.number.int()}, undefined]), ...overrideResponse})

export const getListHonorRankingsResponseMock = (overrideResponse?: HonorRanking[]): HonorRanking[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({avatar: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), title: faker.string.alpha({length: {min: 10, max: 20}}), metric: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.number.int(), delta: faker.number.int()})))

export const getListHonorPointsResponseMock = (overrideResponse?: HonorTransaction[]): HonorTransaction[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({metric: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), source: faker.string.alpha({length: {min: 10, max: 20}}), date: faker.string.alpha({length: {min: 10, max: 20}}), before: faker.number.int(), delta: faker.number.int(), after: faker.number.int()})))

export const getGetHonorCollectionResponseMock = (overrideResponse: Partial<Extract<HonorCollection, object>> = {}): HonorCollection => ({items: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({name: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), rarity: faker.string.alpha({length: {min: 10, max: 20}}), rule: faker.string.alpha({length: {min: 10, max: 20}}), progress: faker.number.int(), goal: faker.number.int()})), equipped: {title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), badges: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}})))}, history: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), ...overrideResponse})

export const getEquipHonorItemsResponseMock = (overrideResponse: Partial<Extract<HonorEquipment, object>> = {}): HonorEquipment => ({title: faker.string.alpha({length: {min: 10, max: 20}}), frame: faker.string.alpha({length: {min: 10, max: 20}}), badges: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), ...overrideResponse})

export const getListSetsResponseMock = (overrideResponse: Partial<Extract<SetList, object>> = {}): SetList => ({sets: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), source: faker.string.alpha({length: {min: 10, max: 20}}), goal: faker.string.alpha({length: {min: 10, max: 20}}), minutes: faker.number.int(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), saved: faker.datatype.boolean()})), mistakes: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), daily: faker.helpers.arrayElement([{reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])}, undefined]), completed: faker.datatype.boolean(), ...overrideResponse})

export const getCreatePracticeSetResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getGetPracticeSetResponseMock = (overrideResponse: Partial<Extract<PracticeSet, object>> = {}): PracticeSet => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), source: faker.string.alpha({length: {min: 10, max: 20}}), goal: faker.string.alpha({length: {min: 10, max: 20}}), minutes: faker.number.int(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), saved: faker.datatype.boolean(), ...overrideResponse})

export const getSaveSetResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getGetPracticeCatalogResponseMock = (overrideResponse: Partial<Extract<PracticeCatalog, object>> = {}): PracticeCatalog => ({sets: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), source: faker.string.alpha({length: {min: 10, max: 20}}), goal: faker.string.alpha({length: {min: 10, max: 20}}), minutes: faker.number.int(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), state: faker.string.alpha({length: {min: 10, max: 20}})})), saved: faker.datatype.boolean()})), ...overrideResponse})

export const getGetPracticeRoundResponseMock = (overrideResponse: Partial<Extract<QuestionList, object>> = {}): QuestionList => ({questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), ...overrideResponse})

export const getGetDailyPracticeResponseMock = (overrideResponse: Partial<Extract<DailyPractice, object>> = {}): DailyPractice => ({daily: faker.helpers.arrayElement([{id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})}, undefined]), completed: faker.datatype.boolean(), resume: faker.helpers.arrayElement([{id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}})}, undefined]), ...overrideResponse})

export const getCheckAnswerResponseMock = (overrideResponse: Partial<Extract<PracticeFeedback, object>> = {}): PracticeFeedback => ({correct: faker.datatype.boolean(), solution: faker.string.alpha({length: {min: 10, max: 20}}), xp: faker.number.int(), rewards: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), ...overrideResponse})

export const getGetQuestionPageResponseMock = (overrideResponse: Partial<Extract<QuestionPage, object>> = {}): QuestionPage => ({questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), total: faker.number.int(), pending: faker.number.int(), size: faker.number.int(), ...overrideResponse})

export const getReviewQuestionsResponseMock = (overrideResponse: Partial<Extract<QuestionList, object>> = {}): QuestionList => ({questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), ...overrideResponse})

export const getCreateQuestionResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getReviewContributionResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListContestsResponseMock = (overrideResponse: Partial<Extract<ContestList, object>> = {}): ContestList => ({pendingQuestions: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), contests: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), spec: {name: faker.string.alpha({length: {min: 10, max: 20}}), organizer: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), rules: faker.string.alpha({length: {min: 10, max: 20}}), rated: faker.datatype.boolean(), deadline: faker.string.alpha({length: {min: 10, max: 20}}), open: faker.string.alpha({length: {min: 10, max: 20}}), close: faker.string.alpha({length: {min: 10, max: 20}}), minutes: faker.number.int()}, registered: faker.datatype.boolean(), count: faker.number.int(), total: faker.number.float({fractionDigits: 2}), choice: faker.number.int(), number: faker.number.int(), essay: faker.number.int(), published: faker.datatype.boolean(), draft: faker.datatype.boolean(), pending: faker.number.int(), eligible: faker.datatype.boolean(), attempt: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), expires: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), submitted: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), now: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getOwnedContestsResponseMock = (overrideResponse: Partial<Extract<ContestList, object>> = {}): ContestList => ({pendingQuestions: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), contests: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), spec: {name: faker.string.alpha({length: {min: 10, max: 20}}), organizer: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), level: faker.string.alpha({length: {min: 10, max: 20}}), rules: faker.string.alpha({length: {min: 10, max: 20}}), rated: faker.datatype.boolean(), deadline: faker.string.alpha({length: {min: 10, max: 20}}), open: faker.string.alpha({length: {min: 10, max: 20}}), close: faker.string.alpha({length: {min: 10, max: 20}}), minutes: faker.number.int()}, registered: faker.datatype.boolean(), count: faker.number.int(), total: faker.number.float({fractionDigits: 2}), choice: faker.number.int(), number: faker.number.int(), essay: faker.number.int(), published: faker.datatype.boolean(), draft: faker.datatype.boolean(), pending: faker.number.int(), eligible: faker.datatype.boolean(), attempt: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), expires: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), submitted: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), now: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getCreateContestResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getOpenRegistrationResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getEnrollContestResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getStartExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getExamRoomResponseMock = (overrideResponse: Partial<Extract<ExamRoom, object>> = {}): ExamRoom => ({attempt: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), expires: faker.string.alpha({length: {min: 10, max: 20}}), now: faker.string.alpha({length: {min: 10, max: 20}}), revision: faker.number.int(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), answers: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.string.alpha({length: {min: 10, max: 20}}), flagged: faker.datatype.boolean()})), submitted: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), ...overrideResponse})

export const getSaveExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getSubmitExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getExamResultsResponseMock = (overrideResponse: Partial<Extract<ExamBoard, object>> = {}): ExamBoard => ({name: faker.string.alpha({length: {min: 10, max: 20}}), now: faker.string.alpha({length: {min: 10, max: 20}}), close: faker.string.alpha({length: {min: 10, max: 20}}), total: faker.number.float({fractionDigits: 2}), published: faker.datatype.boolean(), rated: faker.datatype.boolean(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), entries: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({attempt: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), answered: faker.number.int(), pending: faker.datatype.boolean(), userId: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answers: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.string.alpha({length: {min: 10, max: 20}}), flagged: faker.datatype.boolean()})), undefined]), marks: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), comment: faker.string.alpha({length: {min: 10, max: 20}})})), undefined]), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rank: faker.helpers.arrayElement([faker.number.int(), undefined]), before: faker.helpers.arrayElement([faker.number.int(), undefined]), after: faker.helpers.arrayElement([faker.number.int(), undefined]), prize: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), mine: faker.helpers.arrayElement([{attempt: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), answered: faker.number.int(), pending: faker.datatype.boolean(), userId: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answers: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.string.alpha({length: {min: 10, max: 20}}), flagged: faker.datatype.boolean()})), undefined]), marks: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), comment: faker.string.alpha({length: {min: 10, max: 20}})})), undefined]), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rank: faker.helpers.arrayElement([faker.number.int(), undefined]), before: faker.helpers.arrayElement([faker.number.int(), undefined]), after: faker.helpers.arrayElement([faker.number.int(), undefined]), prize: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), ...overrideResponse})

export const getAppealExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getExamPapersResponseMock = (overrideResponse: Partial<Extract<ExamBoard, object>> = {}): ExamBoard => ({name: faker.string.alpha({length: {min: 10, max: 20}}), now: faker.string.alpha({length: {min: 10, max: 20}}), close: faker.string.alpha({length: {min: 10, max: 20}}), total: faker.number.float({fractionDigits: 2}), published: faker.datatype.boolean(), rated: faker.datatype.boolean(), questions: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({reserved: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), previouslySeen: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), id: faker.string.alpha({length: {min: 10, max: 20}}), subject: faker.string.alpha({length: {min: 10, max: 20}}), topic: faker.string.alpha({length: {min: 10, max: 20}}), kind: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}}), options: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({code: faker.string.alpha({length: {min: 10, max: 20}}), text: faker.string.alpha({length: {min: 10, max: 20}})})), hint: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), state: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answer: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), solution: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), tolerance: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rubric: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), pending: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), points: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined])})), entries: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({attempt: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), answered: faker.number.int(), pending: faker.datatype.boolean(), userId: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answers: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.string.alpha({length: {min: 10, max: 20}}), flagged: faker.datatype.boolean()})), undefined]), marks: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), comment: faker.string.alpha({length: {min: 10, max: 20}})})), undefined]), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rank: faker.helpers.arrayElement([faker.number.int(), undefined]), before: faker.helpers.arrayElement([faker.number.int(), undefined]), after: faker.helpers.arrayElement([faker.number.int(), undefined]), prize: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), mine: faker.helpers.arrayElement([{attempt: faker.string.alpha({length: {min: 10, max: 20}}), submitted: faker.string.alpha({length: {min: 10, max: 20}}), answered: faker.number.int(), pending: faker.datatype.boolean(), userId: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), answers: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), value: faker.string.alpha({length: {min: 10, max: 20}}), flagged: faker.datatype.boolean()})), undefined]), marks: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), comment: faker.string.alpha({length: {min: 10, max: 20}})})), undefined]), score: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), rank: faker.helpers.arrayElement([faker.number.int(), undefined]), before: faker.helpers.arrayElement([faker.number.int(), undefined]), after: faker.helpers.arrayElement([faker.number.int(), undefined]), prize: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), ...overrideResponse})

export const getGradeExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getPublishExamResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListExamAppealsResponseMock = (overrideResponse: Partial<Extract<ExamAppeals, object>> = {}): ExamAppeals => ({appeals: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({referral: faker.string.alpha({length: {min: 10, max: 20}}), student: faker.string.alpha({length: {min: 10, max: 20}}), answer: faker.string.alpha({length: {min: 10, max: 20}}), comment: faker.string.alpha({length: {min: 10, max: 20}}), id: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), attempt: faker.string.alpha({length: {min: 10, max: 20}}), question: faker.string.alpha({length: {min: 10, max: 20}}), reason: faker.string.alpha({length: {min: 10, max: 20}})})), ...overrideResponse})

export const getResolveExamAppealResponseMock = (overrideResponse: Partial<Extract<LearningReceipt, object>> = {}): LearningReceipt => ({id: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})

export const getListLecturerRequestsResponseMock = (overrideResponse?: LecturerRequest[]): LecturerRequest[] => (overrideResponse ?? Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.alpha({length: {min: 10, max: 20}}), userId: faker.string.alpha({length: {min: 10, max: 20}}), name: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.string.alpha({length: {min: 10, max: 20}}), school: faker.string.alpha({length: {min: 10, max: 20}}), message: faker.string.alpha({length: {min: 10, max: 20}}), status: faker.string.alpha({length: {min: 10, max: 20}}), reason: faker.string.alpha({length: {min: 10, max: 20}}), submittedAt: faker.date.past().toISOString().slice(0, 19) + 'Z'})))


export const getRegisterMockHandler = (overrideResponse?: AcceptedResponse | ((info: Parameters<HttpResponseResolver<PathParams, RegisterBody>>[0]) => Promise<AcceptedResponse> | AcceptedResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, RegisterBody>('*/api/v1/auth/register', async (info: Parameters<HttpResponseResolver<PathParams, RegisterBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRegisterResponseMock(),
      { status: 202
      })
  }, options)
}

export const getVerifyEmailMockHandler = (overrideResponse?: SessionResponse | ((info: Parameters<HttpResponseResolver<PathParams, VerifyEmailBody>>[0]) => Promise<SessionResponse> | SessionResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, VerifyEmailBody>('*/api/v1/auth/verify-email', async (info: Parameters<HttpResponseResolver<PathParams, VerifyEmailBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getVerifyEmailResponseMock(),
      { status: 200
      })
  }, options)
}

export const getLoginMockHandler = (overrideResponse?: SessionResponse | ((info: Parameters<HttpResponseResolver<PathParams, Credentials>>[0]) => Promise<SessionResponse> | SessionResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, Credentials>('*/api/v1/auth/login', async (info: Parameters<HttpResponseResolver<PathParams, Credentials>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getLoginResponseMock(),
      { status: 200
      })
  }, options)
}

export const getForgotPasswordMockHandler = (overrideResponse?: AcceptedResponse | ((info: Parameters<HttpResponseResolver<PathParams, ForgotPasswordBody>>[0]) => Promise<AcceptedResponse> | AcceptedResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, ForgotPasswordBody>('*/api/v1/auth/forgot-password', async (info: Parameters<HttpResponseResolver<PathParams, ForgotPasswordBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getForgotPasswordResponseMock(),
      { status: 202
      })
  }, options)
}

export const getResetPasswordMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, ResetPasswordBody>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, ResetPasswordBody>('*/api/v1/auth/reset-password', async (info: Parameters<HttpResponseResolver<PathParams, ResetPasswordBody>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getRefreshSessionMockHandler = (overrideResponse?: SessionResponse | ((info: Parameters<HttpResponseResolver<PathParams, EmptyBody>>[0]) => Promise<SessionResponse> | SessionResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, EmptyBody>('*/api/v1/auth/refresh', async (info: Parameters<HttpResponseResolver<PathParams, EmptyBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRefreshSessionResponseMock(),
      { status: 200
      })
  }, options)
}

export const getLogoutMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, EmptyBody>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, EmptyBody>('*/api/v1/auth/logout', async (info: Parameters<HttpResponseResolver<PathParams, EmptyBody>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getGetCurrentUserMockHandler = (overrideResponse?: UserResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<UserResponse> | UserResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/auth/me', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetCurrentUserResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListUsersMockHandler = (overrideResponse?: ListUsers200 | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ListUsers200> | ListUsers200), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/users', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListUsersResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAssignRoleMockHandler = (overrideResponse?: UserResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AssignRoleBody>>[0]) => Promise<UserResponse> | UserResponse), options?: RequestHandlerOptions) => {
  return http.patch<{ id: string }, AssignRoleBody>('*/api/v1/admin/users/:id/role', async (info: Parameters<HttpResponseResolver<{ id: string }, AssignRoleBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAssignRoleResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAdminOverviewMockHandler = (overrideResponse?: AdminOverview | ((info: Parameters<HttpResponseResolver>[0]) => Promise<AdminOverview> | AdminOverview), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/overview', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminOverviewResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetAvatarMockHandler = (overrideResponse?: Blob | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<Blob> | Blob), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/avatars/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {

  const binaryBody = overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAvatarResponseMock();
    return new HttpResponse(binaryBody,
      { status: 200,
        headers: { 'Content-Type': 'image/jpeg' }
      })
  }, options)
}

export const getMarkAllNotificationsSeenMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post('*/api/v1/notifications/seen', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMarkAllNotificationsSeenResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListPostsMockHandler = (overrideResponse?: FeedPost[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<FeedPost[]> | FeedPost[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/posts', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListPostsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getPublishPostMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<PathParams, PostDraft>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<PathParams, PostDraft>('*/api/v1/posts', async (info: Parameters<HttpResponseResolver<PathParams, PostDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getPublishPostResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReadPostMockHandler = (overrideResponse?: FeedPost | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<FeedPost> | FeedPost), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/posts/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReadPostResponseMock(),
      { status: 200
      })
  }, options)
}

export const getPostOptionsMockHandler = (overrideResponse?: PostOptions | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PostOptions> | PostOptions), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/post-options', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getPostOptionsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSetReactionMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, PostReaction>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, PostReaction>('*/api/v1/posts/:id/reactions', async (info: Parameters<HttpResponseResolver<{ id: string }, PostReaction>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSetReactionResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAddCommentMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, NewComment>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, NewComment>('*/api/v1/posts/:id/comments', async (info: Parameters<HttpResponseResolver<{ id: string }, NewComment>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAddCommentResponseMock(),
      { status: 200
      })
  }, options)
}

export const getDeleteCommentMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/comments/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getDeleteCommentResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReportPostMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, NewReport>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, NewReport>('*/api/v1/posts/:id/reports', async (info: Parameters<HttpResponseResolver<{ id: string }, NewReport>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReportPostResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListReportsMockHandler = (overrideResponse?: PostReport[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PostReport[]> | PostReport[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/reports', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListReportsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getResolveReportMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ReportDecision>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ReportDecision>('*/api/v1/reports/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, ReportDecision>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getResolveReportResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCommunityNoticesMockHandler = (overrideResponse?: CommunityNotice[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<CommunityNotice[]> | CommunityNotice[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/notifications', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCommunityNoticesResponseMock(),
      { status: 200
      })
  }, options)
}

export const getMarkNoticeSeenMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }>('*/api/v1/notifications/:id/seen', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMarkNoticeSeenResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReadProfileMockHandler = (overrideResponse?: PublicProfile | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PublicProfile> | PublicProfile), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/profiles/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReadProfileResponseMock(),
      { status: 200
      })
  }, options)
}

export const getEditProfileMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<PathParams, ProfileEdit>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.patch<PathParams, ProfileEdit>('*/api/v1/profile', async (info: Parameters<HttpResponseResolver<PathParams, ProfileEdit>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getEditProfileResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCommunitySidebarMockHandler = (overrideResponse?: CommunitySidebar | ((info: Parameters<HttpResponseResolver>[0]) => Promise<CommunitySidebar> | CommunitySidebar), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/community-sidebar', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCommunitySidebarResponseMock(),
      { status: 200
      })
  }, options)
}

export const getManageTeamsMockHandler = (overrideResponse?: TeamDirectory | ((info: Parameters<HttpResponseResolver>[0]) => Promise<TeamDirectory> | TeamDirectory), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/manage/teams', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getManageTeamsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSaveTeamMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<PathParams, TeamChange>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.post<PathParams, TeamChange>('*/api/v1/manage/teams', async (info: Parameters<HttpResponseResolver<PathParams, TeamChange>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSaveTeamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getMyMembershipsMockHandler = (overrideResponse?: OwnMembership[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<OwnMembership[]> | OwnMembership[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/memberships', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMyMembershipsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getShowMembershipMockHandler = (overrideResponse?: PostReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, RosterVisibility>>[0]) => Promise<PostReceipt> | PostReceipt), options?: RequestHandlerOptions) => {
  return http.patch<{ id: string }, RosterVisibility>('*/api/v1/memberships/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, RosterVisibility>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getShowMembershipResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetLoginProvidersMockHandler = (overrideResponse?: LoginProviders | ((info: Parameters<HttpResponseResolver>[0]) => Promise<LoginProviders> | LoginProviders), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/auth/providers', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetLoginProvidersResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAuthorizeGoogleMockHandler = (overrideResponse?: GoogleAuthorization | ((info: Parameters<HttpResponseResolver<PathParams, GoogleAuthorizationInput>>[0]) => Promise<GoogleAuthorization> | GoogleAuthorization), options?: RequestHandlerOptions) => {
  return http.post<PathParams, GoogleAuthorizationInput>('*/api/v1/auth/google/authorize', async (info: Parameters<HttpResponseResolver<PathParams, GoogleAuthorizationInput>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAuthorizeGoogleResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCompleteGoogleAuthorizationMockHandler = (overrideResponse?: unknown | ((info: Parameters<HttpResponseResolver>[0]) => Promise<unknown> | unknown), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/auth/google/callback', async (info: Parameters<HttpResponseResolver>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 200
      })
  }, options)
}

export const getStartGoogleSignInMockHandler = (overrideResponse?: GoogleChallenge | ((info: Parameters<HttpResponseResolver<PathParams, StartGoogleSignInBody>>[0]) => Promise<GoogleChallenge> | GoogleChallenge), options?: RequestHandlerOptions) => {
  return http.post<PathParams, StartGoogleSignInBody>('*/api/v1/auth/google/challenge', async (info: Parameters<HttpResponseResolver<PathParams, StartGoogleSignInBody>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getStartGoogleSignInResponseMock(),
      { status: 200
      })
  }, options)
}

export const getLoginWithGoogleMockHandler = (overrideResponse?: SessionResponse | ((info: Parameters<HttpResponseResolver<PathParams, GoogleCredential>>[0]) => Promise<SessionResponse> | SessionResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, GoogleCredential>('*/api/v1/auth/google', async (info: Parameters<HttpResponseResolver<PathParams, GoogleCredential>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getLoginWithGoogleResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetGoogleLinkMockHandler = (overrideResponse?: GoogleLink | ((info: Parameters<HttpResponseResolver>[0]) => Promise<GoogleLink> | GoogleLink), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/account/google', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetGoogleLinkResponseMock(),
      { status: 200
      })
  }, options)
}

export const getLinkGoogleAccountMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, GoogleCredential>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, GoogleCredential>('*/api/v1/account/google', async (info: Parameters<HttpResponseResolver<PathParams, GoogleCredential>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getUnlinkGoogleAccountMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, UnlinkGoogleBody>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<PathParams, UnlinkGoogleBody>('*/api/v1/account/google', async (info: Parameters<HttpResponseResolver<PathParams, UnlinkGoogleBody>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getListHonorsMockHandler = (overrideResponse?: HonorAward[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorAward[]> | HonorAward[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/honors', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListHonorsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetHonorMockHandler = (overrideResponse?: HonorAward | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<HonorAward> | HonorAward), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/honors/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetHonorResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRespondHonorTagMockHandler = (overrideResponse?: HonorRecord | ((info: Parameters<HttpResponseResolver<{ id: string }, HonorTag>>[0]) => Promise<HonorRecord> | HonorRecord), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, HonorTag>('*/api/v1/honors/:id/tag', async (info: Parameters<HttpResponseResolver<{ id: string }, HonorTag>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRespondHonorTagResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListHonorTeamsMockHandler = (overrideResponse?: HonorTeam[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorTeam[]> | HonorTeam[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/teams', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListHonorTeamsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListHonorClaimsMockHandler = (overrideResponse?: HonorClaim[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorClaim[]> | HonorClaim[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/claims', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListHonorClaimsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSubmitHonorClaimMockHandler = (overrideResponse?: HonorRecord | ((info: Parameters<HttpResponseResolver<PathParams, HonorClaimInput>>[0]) => Promise<HonorRecord> | HonorRecord), options?: RequestHandlerOptions) => {
  return http.post<PathParams, HonorClaimInput>('*/api/v1/claims', async (info: Parameters<HttpResponseResolver<PathParams, HonorClaimInput>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSubmitHonorClaimResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReviewQueueMockHandler = (overrideResponse?: HonorClaim[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorClaim[]> | HonorClaim[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/manage/claims', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReviewQueueResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetHonorEvidenceMockHandler = (overrideResponse?: HonorEvidence | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<HonorEvidence> | HonorEvidence), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/claims/:id/evidence', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetHonorEvidenceResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReviewHonorClaimMockHandler = (overrideResponse?: HonorRecord | ((info: Parameters<HttpResponseResolver<{ id: string }, HonorReview>>[0]) => Promise<HonorRecord> | HonorRecord), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, HonorReview>('*/api/v1/claims/:id/review', async (info: Parameters<HttpResponseResolver<{ id: string }, HonorReview>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReviewHonorClaimResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetIndividualStandingsMockHandler = (overrideResponse?: StandingPage | ((info: Parameters<HttpResponseResolver>[0]) => Promise<StandingPage> | StandingPage), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/rankings/individual', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetIndividualStandingsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListHonorRankingsMockHandler = (overrideResponse?: HonorRanking[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorRanking[]> | HonorRanking[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/rankings', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListHonorRankingsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListHonorPointsMockHandler = (overrideResponse?: HonorTransaction[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorTransaction[]> | HonorTransaction[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/points', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListHonorPointsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetHonorCollectionMockHandler = (overrideResponse?: HonorCollection | ((info: Parameters<HttpResponseResolver>[0]) => Promise<HonorCollection> | HonorCollection), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/collection', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetHonorCollectionResponseMock(),
      { status: 200
      })
  }, options)
}

export const getEquipHonorItemsMockHandler = (overrideResponse?: HonorEquipment | ((info: Parameters<HttpResponseResolver<PathParams, HonorEquipment>>[0]) => Promise<HonorEquipment> | HonorEquipment), options?: RequestHandlerOptions) => {
  return http.post<PathParams, HonorEquipment>('*/api/v1/collection', async (info: Parameters<HttpResponseResolver<PathParams, HonorEquipment>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getEquipHonorItemsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListSetsMockHandler = (overrideResponse?: SetList | ((info: Parameters<HttpResponseResolver>[0]) => Promise<SetList> | SetList), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/sets', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListSetsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCreatePracticeSetMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<PathParams, PracticeSetDraft>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<PathParams, PracticeSetDraft>('*/api/v1/sets', async (info: Parameters<HttpResponseResolver<PathParams, PracticeSetDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreatePracticeSetResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetPracticeSetMockHandler = (overrideResponse?: PracticeSet | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PracticeSet> | PracticeSet), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/sets/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetPracticeSetResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSaveSetMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, SavePracticeSet>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, SavePracticeSet>('*/api/v1/sets/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, SavePracticeSet>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSaveSetResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetPracticeCatalogMockHandler = (overrideResponse?: PracticeCatalog | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PracticeCatalog> | PracticeCatalog), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/practice/catalog', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetPracticeCatalogResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetPracticeRoundMockHandler = (overrideResponse?: QuestionList | ((info: Parameters<HttpResponseResolver>[0]) => Promise<QuestionList> | QuestionList), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/practice/round', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetPracticeRoundResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetDailyPracticeMockHandler = (overrideResponse?: DailyPractice | ((info: Parameters<HttpResponseResolver>[0]) => Promise<DailyPractice> | DailyPractice), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/practice/daily', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetDailyPracticeResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCheckAnswerMockHandler = (overrideResponse?: PracticeFeedback | ((info: Parameters<HttpResponseResolver<{ id: string }, PracticeInput>>[0]) => Promise<PracticeFeedback> | PracticeFeedback), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, PracticeInput>('*/api/v1/practice/:id/check', async (info: Parameters<HttpResponseResolver<{ id: string }, PracticeInput>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCheckAnswerResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetQuestionPageMockHandler = (overrideResponse?: QuestionPage | ((info: Parameters<HttpResponseResolver>[0]) => Promise<QuestionPage> | QuestionPage), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/questions/page', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetQuestionPageResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReviewQuestionsMockHandler = (overrideResponse?: QuestionList | ((info: Parameters<HttpResponseResolver>[0]) => Promise<QuestionList> | QuestionList), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/questions', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReviewQuestionsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCreateQuestionMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<PathParams, QuestionDraft>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<PathParams, QuestionDraft>('*/api/v1/questions', async (info: Parameters<HttpResponseResolver<PathParams, QuestionDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateQuestionResponseMock(),
      { status: 200
      })
  }, options)
}

export const getReviewContributionMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, QuestionReview>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, QuestionReview>('*/api/v1/questions/:id/review', async (info: Parameters<HttpResponseResolver<{ id: string }, QuestionReview>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReviewContributionResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListContestsMockHandler = (overrideResponse?: ContestList | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ContestList> | ContestList), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/contests', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListContestsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getOwnedContestsMockHandler = (overrideResponse?: ContestList | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ContestList> | ContestList), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/manage/contests', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getOwnedContestsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCreateContestMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<PathParams, ContestDraft>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<PathParams, ContestDraft>('*/api/v1/manage/contests', async (info: Parameters<HttpResponseResolver<PathParams, ContestDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateContestResponseMock(),
      { status: 200
      })
  }, options)
}

export const getOpenRegistrationMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }>('*/api/v1/manage/contests/:id/open', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getOpenRegistrationResponseMock(),
      { status: 200
      })
  }, options)
}

export const getEnrollContestMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ContestEnrollment>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ContestEnrollment>('*/api/v1/contests/:id/registration', async (info: Parameters<HttpResponseResolver<{ id: string }, ContestEnrollment>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getEnrollContestResponseMock(),
      { status: 200
      })
  }, options)
}

export const getStartExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }>('*/api/v1/exams/:id/start', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getStartExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getExamRoomMockHandler = (overrideResponse?: ExamRoom | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ExamRoom> | ExamRoom), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/exams/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getExamRoomResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSaveExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ExamDraft>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, ExamDraft>('*/api/v1/exams/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, ExamDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSaveExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSubmitExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ExamDraft>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ExamDraft>('*/api/v1/exams/:id/submit', async (info: Parameters<HttpResponseResolver<{ id: string }, ExamDraft>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSubmitExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getExamResultsMockHandler = (overrideResponse?: ExamBoard | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ExamBoard> | ExamBoard), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/results/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getExamResultsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAppealExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, SubmissionAppeal>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, SubmissionAppeal>('*/api/v1/results/:id/appeals', async (info: Parameters<HttpResponseResolver<{ id: string }, SubmissionAppeal>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAppealExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getExamPapersMockHandler = (overrideResponse?: ExamBoard | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ExamBoard> | ExamBoard), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/manage/contests/:id/grade', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getExamPapersResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGradeExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ExamGrade>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ExamGrade>('*/api/v1/manage/contests/:id/grade', async (info: Parameters<HttpResponseResolver<{ id: string }, ExamGrade>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGradeExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getPublishExamMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ExamPublication>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ExamPublication>('*/api/v1/manage/contests/:id/publish', async (info: Parameters<HttpResponseResolver<{ id: string }, ExamPublication>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getPublishExamResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListExamAppealsMockHandler = (overrideResponse?: ExamAppeals | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ExamAppeals> | ExamAppeals), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/manage/appeals', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListExamAppealsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getResolveExamAppealMockHandler = (overrideResponse?: LearningReceipt | ((info: Parameters<HttpResponseResolver<{ id: string }, ExamResponse>>[0]) => Promise<LearningReceipt> | LearningReceipt), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, ExamResponse>('*/api/v1/manage/appeals/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, ExamResponse>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getResolveExamAppealResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListLecturerRequestsMockHandler = (overrideResponse?: LecturerRequest[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<LecturerRequest[]> | LecturerRequest[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/lecturer-requests', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListLecturerRequestsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRequestLecturerAccessMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, LecturerApplication>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, LecturerApplication>('*/api/v1/lecturer-requests', async (info: Parameters<HttpResponseResolver<PathParams, LecturerApplication>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 201
      })
  }, options)
}

export const getReviewLecturerRequestMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }, LecturerDecision>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, LecturerDecision>('*/api/v1/lecturer-requests/:id/review', async (info: Parameters<HttpResponseResolver<{ id: string }, LecturerDecision>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}
export const getOlympicPlatformAPIMock = () => [
  getRegisterMockHandler(),
  getVerifyEmailMockHandler(),
  getLoginMockHandler(),
  getForgotPasswordMockHandler(),
  getResetPasswordMockHandler(),
  getRefreshSessionMockHandler(),
  getLogoutMockHandler(),
  getGetCurrentUserMockHandler(),
  getListUsersMockHandler(),
  getAssignRoleMockHandler(),
  getAdminOverviewMockHandler(),
  getGetAvatarMockHandler(),
  getMarkAllNotificationsSeenMockHandler(),
  getListPostsMockHandler(),
  getPublishPostMockHandler(),
  getReadPostMockHandler(),
  getPostOptionsMockHandler(),
  getSetReactionMockHandler(),
  getAddCommentMockHandler(),
  getDeleteCommentMockHandler(),
  getReportPostMockHandler(),
  getListReportsMockHandler(),
  getResolveReportMockHandler(),
  getCommunityNoticesMockHandler(),
  getMarkNoticeSeenMockHandler(),
  getReadProfileMockHandler(),
  getEditProfileMockHandler(),
  getCommunitySidebarMockHandler(),
  getManageTeamsMockHandler(),
  getSaveTeamMockHandler(),
  getMyMembershipsMockHandler(),
  getShowMembershipMockHandler(),
  getGetLoginProvidersMockHandler(),
  getAuthorizeGoogleMockHandler(),
  getCompleteGoogleAuthorizationMockHandler(),
  getStartGoogleSignInMockHandler(),
  getLoginWithGoogleMockHandler(),
  getGetGoogleLinkMockHandler(),
  getLinkGoogleAccountMockHandler(),
  getUnlinkGoogleAccountMockHandler(),
  getListHonorsMockHandler(),
  getGetHonorMockHandler(),
  getRespondHonorTagMockHandler(),
  getListHonorTeamsMockHandler(),
  getListHonorClaimsMockHandler(),
  getSubmitHonorClaimMockHandler(),
  getReviewQueueMockHandler(),
  getGetHonorEvidenceMockHandler(),
  getReviewHonorClaimMockHandler(),
  getGetIndividualStandingsMockHandler(),
  getListHonorRankingsMockHandler(),
  getListHonorPointsMockHandler(),
  getGetHonorCollectionMockHandler(),
  getEquipHonorItemsMockHandler(),
  getListSetsMockHandler(),
  getCreatePracticeSetMockHandler(),
  getGetPracticeSetMockHandler(),
  getSaveSetMockHandler(),
  getGetPracticeCatalogMockHandler(),
  getGetPracticeRoundMockHandler(),
  getGetDailyPracticeMockHandler(),
  getCheckAnswerMockHandler(),
  getGetQuestionPageMockHandler(),
  getReviewQuestionsMockHandler(),
  getCreateQuestionMockHandler(),
  getReviewContributionMockHandler(),
  getListContestsMockHandler(),
  getOwnedContestsMockHandler(),
  getCreateContestMockHandler(),
  getOpenRegistrationMockHandler(),
  getEnrollContestMockHandler(),
  getStartExamMockHandler(),
  getExamRoomMockHandler(),
  getSaveExamMockHandler(),
  getSubmitExamMockHandler(),
  getExamResultsMockHandler(),
  getAppealExamMockHandler(),
  getExamPapersMockHandler(),
  getGradeExamMockHandler(),
  getPublishExamMockHandler(),
  getListExamAppealsMockHandler(),
  getResolveExamAppealMockHandler(),
  getListLecturerRequestsMockHandler(),
  getRequestLecturerAccessMockHandler(),
  getReviewLecturerRequestMockHandler()
]
