import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  AcceptedResponse,
  AdminOverview,
  AssignRoleBody,
  CommunityNotice,
  CommunitySidebar,
  CommunitySidebarParams,
  CompleteGoogleAuthorizationParams,
  ContestDraft,
  ContestEnrollment,
  ContestList,
  Credentials,
  DailyPractice,
  EmptyBody,
  ErrorResponse,
  ExamAppeals,
  ExamBoard,
  ExamDraft,
  ExamGrade,
  ExamPublication,
  ExamResponse,
  ExamRoom,
  FeedPost,
  ForgotPasswordBody,
  GetIndividualStandingsParams,
  GetPracticeRoundParams,
  GetQuestionPageParams,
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
  ListHonorTeamsParams,
  ListPostsParams,
  ListUsers200,
  ListUsersParams,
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

import { sendCredentials } from '../features/identity/api/credentials';
import { request } from '../lib/api';




const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

/**
 * @summary Request registration code (student accounts only)
 */
export const register = (
    registerBody: RegisterBody,
 signal?: AbortSignal
) => {


      return sendCredentials<AcceptedResponse>(
      {url: `/api/v1/auth/register`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: registerBody, signal
    },
      );
    }



/**
 * @summary Verify Email
 */
export const verifyEmail = (
    verifyEmailBody: VerifyEmailBody,
 signal?: AbortSignal
) => {


      return sendCredentials<SessionResponse>(
      {url: `/api/v1/auth/verify-email`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: verifyEmailBody, signal
    },
      );
    }



/**
 * @summary Login
 */
export const login = (
    credentials: Credentials,
 signal?: AbortSignal
) => {


      return sendCredentials<SessionResponse>(
      {url: `/api/v1/auth/login`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: credentials, signal
    },
      );
    }



/**
 * @summary Forgot Password
 */
export const forgotPassword = (
    forgotPasswordBody: ForgotPasswordBody,
 signal?: AbortSignal
) => {


      return sendCredentials<AcceptedResponse>(
      {url: `/api/v1/auth/forgot-password`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: forgotPasswordBody, signal
    },
      );
    }



/**
 * @summary Reset Password
 */
export const resetPassword = (
    resetPasswordBody: ResetPasswordBody,
 signal?: AbortSignal
) => {


      return sendCredentials<void>(
      {url: `/api/v1/auth/reset-password`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: resetPasswordBody, signal
    },
      );
    }



/**
 * @summary Refresh Session
 */
export const refreshSession = (
    emptyBody: EmptyBody,
 signal?: AbortSignal
) => {


      return sendCredentials<SessionResponse>(
      {url: `/api/v1/auth/refresh`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: emptyBody, signal
    },
      );
    }



/**
 * @summary Logout
 */
export const logout = (
    emptyBody: EmptyBody,
 signal?: AbortSignal
) => {


      return sendCredentials<void>(
      {url: `/api/v1/auth/logout`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: emptyBody, signal
    },
      );
    }



/**
 * @summary Get Current User
 */
export const getCurrentUser = (

 signal?: AbortSignal
) => {


      return request<UserResponse>(
      {url: `/api/v1/auth/me`, method: 'GET', signal
    },
      );
    }




export const getGetCurrentUserQueryKey = () => {
    const queryKey = [
    `/api/v1/auth/me`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCurrentUser>>, ErrorResponse>;
    }


export const getGetCurrentUserQueryOptions = <TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCurrentUserQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCurrentUser>>> = ({ signal }) => getCurrentUser(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> }
}

export type GetCurrentUserQueryResult = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>
export type GetCurrentUserQueryError = ErrorResponse


/** @summary Get Current User */
export function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCurrentUser>>,
          TError,
          Awaited<ReturnType<typeof getCurrentUser>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> }
/** @summary Get Current User */
export function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCurrentUser>>,
          TError,
          Awaited<ReturnType<typeof getCurrentUser>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> }
/** @summary Get Current User */
export function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> }
/** @summary Get Current User */
export function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> } {

  const queryOptions = getGetCurrentUserQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCurrentUser>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary List Users
 */
export const listUsers = (
    params?: ListUsersParams,
 signal?: AbortSignal
) => {


      return request<ListUsers200>(
      {url: `/api/v1/admin/users`, method: 'GET',
        params, signal
    },
      );
    }




export const getListUsersQueryKey = (params?: ListUsersParams,) => {
    const queryKey = [
    `/api/v1/admin/users`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listUsers>>, ErrorResponse>;
    }


export const getListUsersQueryOptions = <TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorResponse>(params?: ListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListUsersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listUsers>>> = ({ signal }) => listUsers(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> }
}

export type ListUsersQueryResult = NonNullable<Awaited<ReturnType<typeof listUsers>>>
export type ListUsersQueryError = ErrorResponse


/** @summary List Users */
export function useListUsers<TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorResponse>(
 params: undefined |  ListUsersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listUsers>>,
          TError,
          Awaited<ReturnType<typeof listUsers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> }
/** @summary List Users */
export function useListUsers<TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorResponse>(
 params?: ListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listUsers>>,
          TError,
          Awaited<ReturnType<typeof listUsers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> }
/** @summary List Users */
export function useListUsers<TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorResponse>(
 params?: ListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> }
/** @summary List Users */
export function useListUsers<TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorResponse>(
 params?: ListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> } {

  const queryOptions = getListUsersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listUsers>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Change another user's role and revoke their sessions (admin only)
 */
export const assignRole = (
    id: string,
    assignRoleBody: AssignRoleBody,
 signal?: AbortSignal
) => {


      return request<UserResponse>(
      {url: `/api/v1/admin/users/${id}/role`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: assignRoleBody, signal
    },
      );
    }




export const getAssignRoleMutationKey = () => ['assignRole'] as const;

export const getAssignRoleMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignRole>>, TError,AssignRoleMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof assignRole>>, TError,AssignRoleMutationVariables, TContext> => {

const mutationKey = getAssignRoleMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof assignRole>>, AssignRoleMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  assignRole(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AssignRoleMutationResult = NonNullable<Awaited<ReturnType<typeof assignRole>>>
    export type AssignRoleMutationBody = AssignRoleBody
    export type AssignRoleMutationError = ErrorResponse
    export type AssignRoleMutationVariables = {id: string;data: AssignRoleBody}

    /** @summary Change another user's role and revoke their sessions (admin only) */
export const useAssignRole = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignRole>>, TError,AssignRoleMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof assignRole>>,
        TError,
        AssignRoleMutationVariables,
        TContext
      > => {
      return useMutation(getAssignRoleMutationOptions(options), queryClient);
    }

/**
 * Administrators only. Counts cover the entire directory. Latest 20 role and school changes are returned in descending order.
 * @summary Admin Overview
 */
export const adminOverview = (

 signal?: AbortSignal
) => {


      return request<AdminOverview>(
      {url: `/api/v1/admin/overview`, method: 'GET', signal
    },
      );
    }




export const getAdminOverviewQueryKey = () => {
    const queryKey = [
    `/api/v1/admin/overview`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof adminOverview>>, ErrorResponse>;
    }


export const getAdminOverviewQueryOptions = <TData = Awaited<ReturnType<typeof adminOverview>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminOverviewQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminOverview>>> = ({ signal }) => adminOverview(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> }
}

export type AdminOverviewQueryResult = NonNullable<Awaited<ReturnType<typeof adminOverview>>>
export type AdminOverviewQueryError = ErrorResponse


/**
 * Administrators only. Counts cover the entire directory. Latest 20 role and school changes are returned in descending order.
 * @summary Admin Overview
 */
export function useAdminOverview<TData = Awaited<ReturnType<typeof adminOverview>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminOverview>>,
          TError,
          Awaited<ReturnType<typeof adminOverview>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> }
/**
 * Administrators only. Counts cover the entire directory. Latest 20 role and school changes are returned in descending order.
 * @summary Admin Overview
 */
export function useAdminOverview<TData = Awaited<ReturnType<typeof adminOverview>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminOverview>>,
          TError,
          Awaited<ReturnType<typeof adminOverview>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> }
/**
 * Administrators only. Counts cover the entire directory. Latest 20 role and school changes are returned in descending order.
 * @summary Admin Overview
 */
export function useAdminOverview<TData = Awaited<ReturnType<typeof adminOverview>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> }
/**
 * Administrators only. Counts cover the entire directory. Latest 20 role and school changes are returned in descending order.
 * @summary Admin Overview
 */
export function useAdminOverview<TData = Awaited<ReturnType<typeof adminOverview>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminOverview>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> } {

  const queryOptions = getAdminOverviewQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof adminOverview>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Get Avatar
 */
export const getAvatar = (
    id: string,
 signal?: AbortSignal
) => {


      return request<Blob>(
      {url: `/api/v1/avatars/${id}`, method: 'GET',
        responseType: 'blob', signal
    },
      );
    }




export const getGetAvatarQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/avatars/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getAvatar>>, ErrorResponse>;
    }


export const getGetAvatarQueryOptions = <TData = Awaited<ReturnType<typeof getAvatar>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAvatarQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAvatar>>> = ({ signal }) => getAvatar(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> }
}

export type GetAvatarQueryResult = NonNullable<Awaited<ReturnType<typeof getAvatar>>>
export type GetAvatarQueryError = ErrorResponse


/** @summary Get Avatar */
export function useGetAvatar<TData = Awaited<ReturnType<typeof getAvatar>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAvatar>>,
          TError,
          Awaited<ReturnType<typeof getAvatar>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> }
/** @summary Get Avatar */
export function useGetAvatar<TData = Awaited<ReturnType<typeof getAvatar>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAvatar>>,
          TError,
          Awaited<ReturnType<typeof getAvatar>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> }
/** @summary Get Avatar */
export function useGetAvatar<TData = Awaited<ReturnType<typeof getAvatar>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> }
/** @summary Get Avatar */
export function useGetAvatar<TData = Awaited<ReturnType<typeof getAvatar>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAvatar>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> } {

  const queryOptions = getGetAvatarQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getAvatar>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Mark All Notifications Seen
 */
export const markAllNotificationsSeen = (

 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/notifications/seen`, method: 'POST', signal
    },
      );
    }




export const getMarkAllNotificationsSeenMutationKey = () => ['markAllNotificationsSeen'] as const;

export const getMarkAllNotificationsSeenMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsSeen>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsSeen>>, TError,void, TContext> => {

const mutationKey = getMarkAllNotificationsSeenMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markAllNotificationsSeen>>, void> = () => {


          return  markAllNotificationsSeen()
        }






  return  { mutationFn, ...mutationOptions }}

    export type MarkAllNotificationsSeenMutationResult = NonNullable<Awaited<ReturnType<typeof markAllNotificationsSeen>>>

    export type MarkAllNotificationsSeenMutationError = ErrorResponse


    /** @summary Mark All Notifications Seen */
export const useMarkAllNotificationsSeen = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsSeen>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markAllNotificationsSeen>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getMarkAllNotificationsSeenMutationOptions(options), queryClient);
    }

/**
 * @summary List Posts
 */
export const listPosts = (
    params?: ListPostsParams,
 signal?: AbortSignal
) => {


      return request<FeedPost[]>(
      {url: `/api/v1/posts`, method: 'GET',
        params, signal
    },
      );
    }




export const getListPostsQueryKey = (params?: ListPostsParams,) => {
    const queryKey = [
    `/api/v1/posts`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listPosts>>, ErrorResponse>;
    }


export const getListPostsQueryOptions = <TData = Awaited<ReturnType<typeof listPosts>>, TError = ErrorResponse>(params?: ListPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListPostsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listPosts>>> = ({ signal }) => listPosts(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> }
}

export type ListPostsQueryResult = NonNullable<Awaited<ReturnType<typeof listPosts>>>
export type ListPostsQueryError = ErrorResponse


/** @summary List Posts */
export function useListPosts<TData = Awaited<ReturnType<typeof listPosts>>, TError = ErrorResponse>(
 params: undefined |  ListPostsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPosts>>,
          TError,
          Awaited<ReturnType<typeof listPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> }
/** @summary List Posts */
export function useListPosts<TData = Awaited<ReturnType<typeof listPosts>>, TError = ErrorResponse>(
 params?: ListPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPosts>>,
          TError,
          Awaited<ReturnType<typeof listPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> }
/** @summary List Posts */
export function useListPosts<TData = Awaited<ReturnType<typeof listPosts>>, TError = ErrorResponse>(
 params?: ListPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> }
/** @summary List Posts */
export function useListPosts<TData = Awaited<ReturnType<typeof listPosts>>, TError = ErrorResponse>(
 params?: ListPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPosts>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> } {

  const queryOptions = getListPostsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listPosts>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Publish Post
 */
export const publishPost = (
    postDraft: PostDraft,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/posts`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: postDraft, signal
    },
      );
    }




export const getPublishPostMutationKey = () => ['publishPost'] as const;

export const getPublishPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof publishPost>>, TError,PublishPostMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof publishPost>>, TError,PublishPostMutationVariables, TContext> => {

const mutationKey = getPublishPostMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof publishPost>>, PublishPostMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  publishPost(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PublishPostMutationResult = NonNullable<Awaited<ReturnType<typeof publishPost>>>
    export type PublishPostMutationBody = PostDraft
    export type PublishPostMutationError = ErrorResponse
    export type PublishPostMutationVariables = {data: PostDraft}

    /** @summary Publish Post */
export const usePublishPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof publishPost>>, TError,PublishPostMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof publishPost>>,
        TError,
        PublishPostMutationVariables,
        TContext
      > => {
      return useMutation(getPublishPostMutationOptions(options), queryClient);
    }

/**
 * @summary Read Post
 */
export const readPost = (
    id: string,
 signal?: AbortSignal
) => {


      return request<FeedPost>(
      {url: `/api/v1/posts/${id}`, method: 'GET', signal
    },
      );
    }




export const getReadPostQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/posts/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof readPost>>, ErrorResponse>;
    }


export const getReadPostQueryOptions = <TData = Awaited<ReturnType<typeof readPost>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getReadPostQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof readPost>>> = ({ signal }) => readPost(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> }
}

export type ReadPostQueryResult = NonNullable<Awaited<ReturnType<typeof readPost>>>
export type ReadPostQueryError = ErrorResponse


/** @summary Read Post */
export function useReadPost<TData = Awaited<ReturnType<typeof readPost>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof readPost>>,
          TError,
          Awaited<ReturnType<typeof readPost>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> }
/** @summary Read Post */
export function useReadPost<TData = Awaited<ReturnType<typeof readPost>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof readPost>>,
          TError,
          Awaited<ReturnType<typeof readPost>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> }
/** @summary Read Post */
export function useReadPost<TData = Awaited<ReturnType<typeof readPost>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> }
/** @summary Read Post */
export function useReadPost<TData = Awaited<ReturnType<typeof readPost>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readPost>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> } {

  const queryOptions = getReadPostQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readPost>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Post Options
 */
export const postOptions = (

 signal?: AbortSignal
) => {


      return request<PostOptions>(
      {url: `/api/v1/post-options`, method: 'GET', signal
    },
      );
    }




export const getPostOptionsQueryKey = () => {
    const queryKey = [
    `/api/v1/post-options`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof postOptions>>, ErrorResponse>;
    }


export const getPostOptionsQueryOptions = <TData = Awaited<ReturnType<typeof postOptions>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getPostOptionsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof postOptions>>> = ({ signal }) => postOptions(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> }
}

export type PostOptionsQueryResult = NonNullable<Awaited<ReturnType<typeof postOptions>>>
export type PostOptionsQueryError = ErrorResponse


/** @summary Post Options */
export function usePostOptions<TData = Awaited<ReturnType<typeof postOptions>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof postOptions>>,
          TError,
          Awaited<ReturnType<typeof postOptions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> }
/** @summary Post Options */
export function usePostOptions<TData = Awaited<ReturnType<typeof postOptions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof postOptions>>,
          TError,
          Awaited<ReturnType<typeof postOptions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> }
/** @summary Post Options */
export function usePostOptions<TData = Awaited<ReturnType<typeof postOptions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> }
/** @summary Post Options */
export function usePostOptions<TData = Awaited<ReturnType<typeof postOptions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof postOptions>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> } {

  const queryOptions = getPostOptionsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof postOptions>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Set Reaction
 */
export const setReaction = (
    id: string,
    postReaction: PostReaction,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/posts/${id}/reactions`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: postReaction, signal
    },
      );
    }




export const getSetReactionMutationKey = () => ['setReaction'] as const;

export const getSetReactionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setReaction>>, TError,SetReactionMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof setReaction>>, TError,SetReactionMutationVariables, TContext> => {

const mutationKey = getSetReactionMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof setReaction>>, SetReactionMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  setReaction(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SetReactionMutationResult = NonNullable<Awaited<ReturnType<typeof setReaction>>>
    export type SetReactionMutationBody = PostReaction
    export type SetReactionMutationError = ErrorResponse
    export type SetReactionMutationVariables = {id: string;data: PostReaction}

    /** @summary Set Reaction */
export const useSetReaction = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setReaction>>, TError,SetReactionMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof setReaction>>,
        TError,
        SetReactionMutationVariables,
        TContext
      > => {
      return useMutation(getSetReactionMutationOptions(options), queryClient);
    }

/**
 * @summary Add Comment
 */
export const addComment = (
    id: string,
    newComment: NewComment,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/posts/${id}/comments`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: newComment, signal
    },
      );
    }




export const getAddCommentMutationKey = () => ['addComment'] as const;

export const getAddCommentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addComment>>, TError,AddCommentMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof addComment>>, TError,AddCommentMutationVariables, TContext> => {

const mutationKey = getAddCommentMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addComment>>, AddCommentMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  addComment(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddCommentMutationResult = NonNullable<Awaited<ReturnType<typeof addComment>>>
    export type AddCommentMutationBody = NewComment
    export type AddCommentMutationError = ErrorResponse
    export type AddCommentMutationVariables = {id: string;data: NewComment}

    /** @summary Add Comment */
export const useAddComment = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addComment>>, TError,AddCommentMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addComment>>,
        TError,
        AddCommentMutationVariables,
        TContext
      > => {
      return useMutation(getAddCommentMutationOptions(options), queryClient);
    }

/**
 * @summary Delete Comment
 */
export const deleteComment = (
    id: string,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/comments/${id}`, method: 'DELETE', signal
    },
      );
    }




export const getDeleteCommentMutationKey = () => ['deleteComment'] as const;

export const getDeleteCommentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError,DeleteCommentMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError,DeleteCommentMutationVariables, TContext> => {

const mutationKey = getDeleteCommentMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteComment>>, DeleteCommentMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  deleteComment(id,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteCommentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteComment>>>

    export type DeleteCommentMutationError = ErrorResponse
    export type DeleteCommentMutationVariables = {id: string}

    /** @summary Delete Comment */
export const useDeleteComment = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError,DeleteCommentMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteComment>>,
        TError,
        DeleteCommentMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteCommentMutationOptions(options), queryClient);
    }

/**
 * @summary Report Post
 */
export const reportPost = (
    id: string,
    newReport: NewReport,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/posts/${id}/reports`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: newReport, signal
    },
      );
    }




export const getReportPostMutationKey = () => ['reportPost'] as const;

export const getReportPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reportPost>>, TError,ReportPostMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reportPost>>, TError,ReportPostMutationVariables, TContext> => {

const mutationKey = getReportPostMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reportPost>>, ReportPostMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  reportPost(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReportPostMutationResult = NonNullable<Awaited<ReturnType<typeof reportPost>>>
    export type ReportPostMutationBody = NewReport
    export type ReportPostMutationError = ErrorResponse
    export type ReportPostMutationVariables = {id: string;data: NewReport}

    /** @summary Report Post */
export const useReportPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reportPost>>, TError,ReportPostMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reportPost>>,
        TError,
        ReportPostMutationVariables,
        TContext
      > => {
      return useMutation(getReportPostMutationOptions(options), queryClient);
    }

/**
 * @summary List Reports
 */
export const listReports = (

 signal?: AbortSignal
) => {


      return request<PostReport[]>(
      {url: `/api/v1/reports`, method: 'GET', signal
    },
      );
    }




export const getListReportsQueryKey = () => {
    const queryKey = [
    `/api/v1/reports`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listReports>>, ErrorResponse>;
    }


export const getListReportsQueryOptions = <TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListReportsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listReports>>> = ({ signal }) => listReports(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> }
}

export type ListReportsQueryResult = NonNullable<Awaited<ReturnType<typeof listReports>>>
export type ListReportsQueryError = ErrorResponse


/** @summary List Reports */
export function useListReports<TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listReports>>,
          TError,
          Awaited<ReturnType<typeof listReports>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> }
/** @summary List Reports */
export function useListReports<TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listReports>>,
          TError,
          Awaited<ReturnType<typeof listReports>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> }
/** @summary List Reports */
export function useListReports<TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> }
/** @summary List Reports */
export function useListReports<TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> } {

  const queryOptions = getListReportsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listReports>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Resolve Report
 */
export const resolveReport = (
    id: string,
    reportDecision: ReportDecision,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/reports/${id}`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: reportDecision, signal
    },
      );
    }




export const getResolveReportMutationKey = () => ['resolveReport'] as const;

export const getResolveReportMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveReport>>, TError,ResolveReportMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof resolveReport>>, TError,ResolveReportMutationVariables, TContext> => {

const mutationKey = getResolveReportMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof resolveReport>>, ResolveReportMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  resolveReport(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ResolveReportMutationResult = NonNullable<Awaited<ReturnType<typeof resolveReport>>>
    export type ResolveReportMutationBody = ReportDecision
    export type ResolveReportMutationError = ErrorResponse
    export type ResolveReportMutationVariables = {id: string;data: ReportDecision}

    /** @summary Resolve Report */
export const useResolveReport = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveReport>>, TError,ResolveReportMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof resolveReport>>,
        TError,
        ResolveReportMutationVariables,
        TContext
      > => {
      return useMutation(getResolveReportMutationOptions(options), queryClient);
    }

/**
 * @summary Community Notices
 */
export const communityNotices = (

 signal?: AbortSignal
) => {


      return request<CommunityNotice[]>(
      {url: `/api/v1/notifications`, method: 'GET', signal
    },
      );
    }




export const getCommunityNoticesQueryKey = () => {
    const queryKey = [
    `/api/v1/notifications`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof communityNotices>>, ErrorResponse>;
    }


export const getCommunityNoticesQueryOptions = <TData = Awaited<ReturnType<typeof communityNotices>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCommunityNoticesQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof communityNotices>>> = ({ signal }) => communityNotices(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> }
}

export type CommunityNoticesQueryResult = NonNullable<Awaited<ReturnType<typeof communityNotices>>>
export type CommunityNoticesQueryError = ErrorResponse


/** @summary Community Notices */
export function useCommunityNotices<TData = Awaited<ReturnType<typeof communityNotices>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof communityNotices>>,
          TError,
          Awaited<ReturnType<typeof communityNotices>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> }
/** @summary Community Notices */
export function useCommunityNotices<TData = Awaited<ReturnType<typeof communityNotices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof communityNotices>>,
          TError,
          Awaited<ReturnType<typeof communityNotices>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> }
/** @summary Community Notices */
export function useCommunityNotices<TData = Awaited<ReturnType<typeof communityNotices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> }
/** @summary Community Notices */
export function useCommunityNotices<TData = Awaited<ReturnType<typeof communityNotices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communityNotices>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> } {

  const queryOptions = getCommunityNoticesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communityNotices>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Mark Notice Seen
 */
export const markNoticeSeen = (
    id: string,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/notifications/${id}/seen`, method: 'POST', signal
    },
      );
    }




export const getMarkNoticeSeenMutationKey = () => ['markNoticeSeen'] as const;

export const getMarkNoticeSeenMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNoticeSeen>>, TError,MarkNoticeSeenMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof markNoticeSeen>>, TError,MarkNoticeSeenMutationVariables, TContext> => {

const mutationKey = getMarkNoticeSeenMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markNoticeSeen>>, MarkNoticeSeenMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  markNoticeSeen(id,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type MarkNoticeSeenMutationResult = NonNullable<Awaited<ReturnType<typeof markNoticeSeen>>>

    export type MarkNoticeSeenMutationError = ErrorResponse
    export type MarkNoticeSeenMutationVariables = {id: string}

    /** @summary Mark Notice Seen */
export const useMarkNoticeSeen = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNoticeSeen>>, TError,MarkNoticeSeenMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markNoticeSeen>>,
        TError,
        MarkNoticeSeenMutationVariables,
        TContext
      > => {
      return useMutation(getMarkNoticeSeenMutationOptions(options), queryClient);
    }

/**
 * @summary Read Profile
 */
export const readProfile = (
    id: string,
 signal?: AbortSignal
) => {


      return request<PublicProfile>(
      {url: `/api/v1/profiles/${id}`, method: 'GET', signal
    },
      );
    }




export const getReadProfileQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/profiles/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof readProfile>>, ErrorResponse>;
    }


export const getReadProfileQueryOptions = <TData = Awaited<ReturnType<typeof readProfile>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getReadProfileQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof readProfile>>> = ({ signal }) => readProfile(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> }
}

export type ReadProfileQueryResult = NonNullable<Awaited<ReturnType<typeof readProfile>>>
export type ReadProfileQueryError = ErrorResponse


/** @summary Read Profile */
export function useReadProfile<TData = Awaited<ReturnType<typeof readProfile>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof readProfile>>,
          TError,
          Awaited<ReturnType<typeof readProfile>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> }
/** @summary Read Profile */
export function useReadProfile<TData = Awaited<ReturnType<typeof readProfile>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof readProfile>>,
          TError,
          Awaited<ReturnType<typeof readProfile>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> }
/** @summary Read Profile */
export function useReadProfile<TData = Awaited<ReturnType<typeof readProfile>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> }
/** @summary Read Profile */
export function useReadProfile<TData = Awaited<ReturnType<typeof readProfile>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof readProfile>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> } {

  const queryOptions = getReadProfileQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof readProfile>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Edit Profile
 */
export const editProfile = (
    profileEdit: ProfileEdit,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/profile`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: profileEdit, signal
    },
      );
    }




export const getEditProfileMutationKey = () => ['editProfile'] as const;

export const getEditProfileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof editProfile>>, TError,EditProfileMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof editProfile>>, TError,EditProfileMutationVariables, TContext> => {

const mutationKey = getEditProfileMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof editProfile>>, EditProfileMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  editProfile(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type EditProfileMutationResult = NonNullable<Awaited<ReturnType<typeof editProfile>>>
    export type EditProfileMutationBody = ProfileEdit
    export type EditProfileMutationError = ErrorResponse
    export type EditProfileMutationVariables = {data: ProfileEdit}

    /** @summary Edit Profile */
export const useEditProfile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof editProfile>>, TError,EditProfileMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof editProfile>>,
        TError,
        EditProfileMutationVariables,
        TContext
      > => {
      return useMutation(getEditProfileMutationOptions(options), queryClient);
    }

/**
 * @summary Community Sidebar
 */
export const communitySidebar = (
    params?: CommunitySidebarParams,
 signal?: AbortSignal
) => {


      return request<CommunitySidebar>(
      {url: `/api/v1/community-sidebar`, method: 'GET',
        params, signal
    },
      );
    }




export const getCommunitySidebarQueryKey = (params?: CommunitySidebarParams,) => {
    const queryKey = [
    `/api/v1/community-sidebar`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof communitySidebar>>, ErrorResponse>;
    }


export const getCommunitySidebarQueryOptions = <TData = Awaited<ReturnType<typeof communitySidebar>>, TError = ErrorResponse>(params?: CommunitySidebarParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCommunitySidebarQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof communitySidebar>>> = ({ signal }) => communitySidebar(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> }
}

export type CommunitySidebarQueryResult = NonNullable<Awaited<ReturnType<typeof communitySidebar>>>
export type CommunitySidebarQueryError = ErrorResponse


/** @summary Community Sidebar */
export function useCommunitySidebar<TData = Awaited<ReturnType<typeof communitySidebar>>, TError = ErrorResponse>(
 params: undefined |  CommunitySidebarParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof communitySidebar>>,
          TError,
          Awaited<ReturnType<typeof communitySidebar>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> }
/** @summary Community Sidebar */
export function useCommunitySidebar<TData = Awaited<ReturnType<typeof communitySidebar>>, TError = ErrorResponse>(
 params?: CommunitySidebarParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof communitySidebar>>,
          TError,
          Awaited<ReturnType<typeof communitySidebar>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> }
/** @summary Community Sidebar */
export function useCommunitySidebar<TData = Awaited<ReturnType<typeof communitySidebar>>, TError = ErrorResponse>(
 params?: CommunitySidebarParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> }
/** @summary Community Sidebar */
export function useCommunitySidebar<TData = Awaited<ReturnType<typeof communitySidebar>>, TError = ErrorResponse>(
 params?: CommunitySidebarParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof communitySidebar>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> } {

  const queryOptions = getCommunitySidebarQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof communitySidebar>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Manage Teams
 */
export const manageTeams = (

 signal?: AbortSignal
) => {


      return request<TeamDirectory>(
      {url: `/api/v1/manage/teams`, method: 'GET', signal
    },
      );
    }




export const getManageTeamsQueryKey = () => {
    const queryKey = [
    `/api/v1/manage/teams`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof manageTeams>>, ErrorResponse>;
    }


export const getManageTeamsQueryOptions = <TData = Awaited<ReturnType<typeof manageTeams>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getManageTeamsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof manageTeams>>> = ({ signal }) => manageTeams(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> }
}

export type ManageTeamsQueryResult = NonNullable<Awaited<ReturnType<typeof manageTeams>>>
export type ManageTeamsQueryError = ErrorResponse


/** @summary Manage Teams */
export function useManageTeams<TData = Awaited<ReturnType<typeof manageTeams>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof manageTeams>>,
          TError,
          Awaited<ReturnType<typeof manageTeams>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> }
/** @summary Manage Teams */
export function useManageTeams<TData = Awaited<ReturnType<typeof manageTeams>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof manageTeams>>,
          TError,
          Awaited<ReturnType<typeof manageTeams>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> }
/** @summary Manage Teams */
export function useManageTeams<TData = Awaited<ReturnType<typeof manageTeams>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> }
/** @summary Manage Teams */
export function useManageTeams<TData = Awaited<ReturnType<typeof manageTeams>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof manageTeams>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> } {

  const queryOptions = getManageTeamsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof manageTeams>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Save Team
 */
export const saveTeam = (
    teamChange: TeamChange,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/manage/teams`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: teamChange, signal
    },
      );
    }




export const getSaveTeamMutationKey = () => ['saveTeam'] as const;

export const getSaveTeamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveTeam>>, TError,SaveTeamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof saveTeam>>, TError,SaveTeamMutationVariables, TContext> => {

const mutationKey = getSaveTeamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof saveTeam>>, SaveTeamMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  saveTeam(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SaveTeamMutationResult = NonNullable<Awaited<ReturnType<typeof saveTeam>>>
    export type SaveTeamMutationBody = TeamChange
    export type SaveTeamMutationError = ErrorResponse
    export type SaveTeamMutationVariables = {data: TeamChange}

    /** @summary Save Team */
export const useSaveTeam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveTeam>>, TError,SaveTeamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof saveTeam>>,
        TError,
        SaveTeamMutationVariables,
        TContext
      > => {
      return useMutation(getSaveTeamMutationOptions(options), queryClient);
    }

/**
 * @summary My Memberships
 */
export const myMemberships = (

 signal?: AbortSignal
) => {


      return request<OwnMembership[]>(
      {url: `/api/v1/memberships`, method: 'GET', signal
    },
      );
    }




export const getMyMembershipsQueryKey = () => {
    const queryKey = [
    `/api/v1/memberships`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof myMemberships>>, ErrorResponse>;
    }


export const getMyMembershipsQueryOptions = <TData = Awaited<ReturnType<typeof myMemberships>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getMyMembershipsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof myMemberships>>> = ({ signal }) => myMemberships(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> }
}

export type MyMembershipsQueryResult = NonNullable<Awaited<ReturnType<typeof myMemberships>>>
export type MyMembershipsQueryError = ErrorResponse


/** @summary My Memberships */
export function useMyMemberships<TData = Awaited<ReturnType<typeof myMemberships>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof myMemberships>>,
          TError,
          Awaited<ReturnType<typeof myMemberships>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> }
/** @summary My Memberships */
export function useMyMemberships<TData = Awaited<ReturnType<typeof myMemberships>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof myMemberships>>,
          TError,
          Awaited<ReturnType<typeof myMemberships>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> }
/** @summary My Memberships */
export function useMyMemberships<TData = Awaited<ReturnType<typeof myMemberships>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> }
/** @summary My Memberships */
export function useMyMemberships<TData = Awaited<ReturnType<typeof myMemberships>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof myMemberships>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> } {

  const queryOptions = getMyMembershipsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof myMemberships>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Show Membership
 */
export const showMembership = (
    id: string,
    rosterVisibility: RosterVisibility,
 signal?: AbortSignal
) => {


      return request<PostReceipt>(
      {url: `/api/v1/memberships/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: rosterVisibility, signal
    },
      );
    }




export const getShowMembershipMutationKey = () => ['showMembership'] as const;

export const getShowMembershipMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof showMembership>>, TError,ShowMembershipMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof showMembership>>, TError,ShowMembershipMutationVariables, TContext> => {

const mutationKey = getShowMembershipMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof showMembership>>, ShowMembershipMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  showMembership(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ShowMembershipMutationResult = NonNullable<Awaited<ReturnType<typeof showMembership>>>
    export type ShowMembershipMutationBody = RosterVisibility
    export type ShowMembershipMutationError = ErrorResponse
    export type ShowMembershipMutationVariables = {id: string;data: RosterVisibility}

    /** @summary Show Membership */
export const useShowMembership = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof showMembership>>, TError,ShowMembershipMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof showMembership>>,
        TError,
        ShowMembershipMutationVariables,
        TContext
      > => {
      return useMutation(getShowMembershipMutationOptions(options), queryClient);
    }

/**
 * Returns Google sign-in capabilities. An empty client ID disables Google. Redirect sign-in is optional and account linking uses Google Identity Services.
 * @summary Get Login Providers
 */
export const getLoginProviders = (

 signal?: AbortSignal
) => {


      return request<LoginProviders>(
      {url: `/api/v1/auth/providers`, method: 'GET', signal
    },
      );
    }




export const getGetLoginProvidersQueryKey = () => {
    const queryKey = [
    `/api/v1/auth/providers`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getLoginProviders>>, ErrorResponse>;
    }


export const getGetLoginProvidersQueryOptions = <TData = Awaited<ReturnType<typeof getLoginProviders>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetLoginProvidersQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getLoginProviders>>> = ({ signal }) => getLoginProviders(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> }
}

export type GetLoginProvidersQueryResult = NonNullable<Awaited<ReturnType<typeof getLoginProviders>>>
export type GetLoginProvidersQueryError = ErrorResponse


/**
 * Returns Google sign-in capabilities. An empty client ID disables Google. Redirect sign-in is optional and account linking uses Google Identity Services.
 * @summary Get Login Providers
 */
export function useGetLoginProviders<TData = Awaited<ReturnType<typeof getLoginProviders>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getLoginProviders>>,
          TError,
          Awaited<ReturnType<typeof getLoginProviders>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> }
/**
 * Returns Google sign-in capabilities. An empty client ID disables Google. Redirect sign-in is optional and account linking uses Google Identity Services.
 * @summary Get Login Providers
 */
export function useGetLoginProviders<TData = Awaited<ReturnType<typeof getLoginProviders>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getLoginProviders>>,
          TError,
          Awaited<ReturnType<typeof getLoginProviders>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> }
/**
 * Returns Google sign-in capabilities. An empty client ID disables Google. Redirect sign-in is optional and account linking uses Google Identity Services.
 * @summary Get Login Providers
 */
export function useGetLoginProviders<TData = Awaited<ReturnType<typeof getLoginProviders>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> }
/**
 * Returns Google sign-in capabilities. An empty client ID disables Google. Redirect sign-in is optional and account linking uses Google Identity Services.
 * @summary Get Login Providers
 */
export function useGetLoginProviders<TData = Awaited<ReturnType<typeof getLoginProviders>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getLoginProviders>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> } {

  const queryOptions = getGetLoginProvidersQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getLoginProviders>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Creates a browser-bound, single-use OpenID Connect authorization request.
 * @summary Authorize Google
 */
export const authorizeGoogle = (
    googleAuthorizationInput: GoogleAuthorizationInput,
 signal?: AbortSignal
) => {


      return request<GoogleAuthorization>(
      {url: `/api/v1/auth/google/authorize`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: googleAuthorizationInput, signal
    },
      );
    }




export const getAuthorizeGoogleMutationKey = () => ['authorizeGoogle'] as const;

export const getAuthorizeGoogleMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authorizeGoogle>>, TError,AuthorizeGoogleMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof authorizeGoogle>>, TError,AuthorizeGoogleMutationVariables, TContext> => {

const mutationKey = getAuthorizeGoogleMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authorizeGoogle>>, AuthorizeGoogleMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authorizeGoogle(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthorizeGoogleMutationResult = NonNullable<Awaited<ReturnType<typeof authorizeGoogle>>>
    export type AuthorizeGoogleMutationBody = GoogleAuthorizationInput
    export type AuthorizeGoogleMutationError = ErrorResponse
    export type AuthorizeGoogleMutationVariables = {data: GoogleAuthorizationInput}

    /**
 * Creates a browser-bound, single-use OpenID Connect authorization request.
 * @summary Authorize Google
 */
export const useAuthorizeGoogle = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authorizeGoogle>>, TError,AuthorizeGoogleMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authorizeGoogle>>,
        TError,
        AuthorizeGoogleMutationVariables,
        TContext
      > => {
      return useMutation(getAuthorizeGoogleMutationOptions(options), queryClient);
    }

/**
 * Consumes the browser-bound transaction, exchanges the Google authorization code and redirects to a same-origin auth page. A successful exchange sets the normal session refresh cookie.
 * @summary Complete Google Authorization
 */
export const completeGoogleAuthorization = (
    params?: CompleteGoogleAuthorizationParams,
 signal?: AbortSignal
) => {


      return request<unknown>(
      {url: `/api/v1/auth/google/callback`, method: 'GET',
        params, signal
    },
      );
    }




export const getCompleteGoogleAuthorizationQueryKey = (params?: CompleteGoogleAuthorizationParams,) => {
    const queryKey = [
    `/api/v1/auth/google/callback`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, void>;
    }


export const getCompleteGoogleAuthorizationQueryOptions = <TData = Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError = void>(params?: CompleteGoogleAuthorizationParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCompleteGoogleAuthorizationQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof completeGoogleAuthorization>>> = ({ signal }) => completeGoogleAuthorization(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> }
}

export type CompleteGoogleAuthorizationQueryResult = NonNullable<Awaited<ReturnType<typeof completeGoogleAuthorization>>>
export type CompleteGoogleAuthorizationQueryError = void


/**
 * Consumes the browser-bound transaction, exchanges the Google authorization code and redirects to a same-origin auth page. A successful exchange sets the normal session refresh cookie.
 * @summary Complete Google Authorization
 */
export function useCompleteGoogleAuthorization<TData = Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError = void>(
 params: undefined |  CompleteGoogleAuthorizationParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof completeGoogleAuthorization>>,
          TError,
          Awaited<ReturnType<typeof completeGoogleAuthorization>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> }
/**
 * Consumes the browser-bound transaction, exchanges the Google authorization code and redirects to a same-origin auth page. A successful exchange sets the normal session refresh cookie.
 * @summary Complete Google Authorization
 */
export function useCompleteGoogleAuthorization<TData = Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError = void>(
 params?: CompleteGoogleAuthorizationParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof completeGoogleAuthorization>>,
          TError,
          Awaited<ReturnType<typeof completeGoogleAuthorization>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> }
/**
 * Consumes the browser-bound transaction, exchanges the Google authorization code and redirects to a same-origin auth page. A successful exchange sets the normal session refresh cookie.
 * @summary Complete Google Authorization
 */
export function useCompleteGoogleAuthorization<TData = Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError = void>(
 params?: CompleteGoogleAuthorizationParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> }
/**
 * Consumes the browser-bound transaction, exchanges the Google authorization code and redirects to a same-origin auth page. A successful exchange sets the normal session refresh cookie.
 * @summary Complete Google Authorization
 */
export function useCompleteGoogleAuthorization<TData = Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError = void>(
 params?: CompleteGoogleAuthorizationParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> } {

  const queryOptions = getCompleteGoogleAuthorizationQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof completeGoogleAuthorization>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Issues a short-lived one-use nonce bound to this browser by an HttpOnly SameSite cookie.
 * @summary Start Google Sign In
 */
export const startGoogleSignIn = (
    startGoogleSignInBody: StartGoogleSignInBody,
 signal?: AbortSignal
) => {


      return request<GoogleChallenge>(
      {url: `/api/v1/auth/google/challenge`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: startGoogleSignInBody, signal
    },
      );
    }




export const getStartGoogleSignInMutationKey = () => ['startGoogleSignIn'] as const;

export const getStartGoogleSignInMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startGoogleSignIn>>, TError,StartGoogleSignInMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof startGoogleSignIn>>, TError,StartGoogleSignInMutationVariables, TContext> => {

const mutationKey = getStartGoogleSignInMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof startGoogleSignIn>>, StartGoogleSignInMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  startGoogleSignIn(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type StartGoogleSignInMutationResult = NonNullable<Awaited<ReturnType<typeof startGoogleSignIn>>>
    export type StartGoogleSignInMutationBody = StartGoogleSignInBody
    export type StartGoogleSignInMutationError = ErrorResponse
    export type StartGoogleSignInMutationVariables = {data: StartGoogleSignInBody}

    /**
 * Issues a short-lived one-use nonce bound to this browser by an HttpOnly SameSite cookie.
 * @summary Start Google Sign In
 */
export const useStartGoogleSignIn = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startGoogleSignIn>>, TError,StartGoogleSignInMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof startGoogleSignIn>>,
        TError,
        StartGoogleSignInMutationVariables,
        TContext
      > => {
      return useMutation(getStartGoogleSignInMutationOptions(options), queryClient);
    }

/**
 * Exchanges a Google ID token and challenge cookie for a normal session. A new account is a student. Existing email accounts must explicitly link Google first.
 * @summary Login With Google
 */
export const loginWithGoogle = (
    googleCredential: GoogleCredential,
 signal?: AbortSignal
) => {


      return request<SessionResponse>(
      {url: `/api/v1/auth/google`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: googleCredential, signal
    },
      );
    }




export const getLoginWithGoogleMutationKey = () => ['loginWithGoogle'] as const;

export const getLoginWithGoogleMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginWithGoogle>>, TError,LoginWithGoogleMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof loginWithGoogle>>, TError,LoginWithGoogleMutationVariables, TContext> => {

const mutationKey = getLoginWithGoogleMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof loginWithGoogle>>, LoginWithGoogleMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  loginWithGoogle(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type LoginWithGoogleMutationResult = NonNullable<Awaited<ReturnType<typeof loginWithGoogle>>>
    export type LoginWithGoogleMutationBody = GoogleCredential
    export type LoginWithGoogleMutationError = ErrorResponse
    export type LoginWithGoogleMutationVariables = {data: GoogleCredential}

    /**
 * Exchanges a Google ID token and challenge cookie for a normal session. A new account is a student. Existing email accounts must explicitly link Google first.
 * @summary Login With Google
 */
export const useLoginWithGoogle = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof loginWithGoogle>>, TError,LoginWithGoogleMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof loginWithGoogle>>,
        TError,
        LoginWithGoogleMutationVariables,
        TContext
      > => {
      return useMutation(getLoginWithGoogleMutationOptions(options), queryClient);
    }

/**
 * Only the signed-in user can read their link status.
 * @summary Get Google Link
 */
export const getGoogleLink = (

 signal?: AbortSignal
) => {


      return request<GoogleLink>(
      {url: `/api/v1/account/google`, method: 'GET', signal
    },
      );
    }




export const getGetGoogleLinkQueryKey = () => {
    const queryKey = [
    `/api/v1/account/google`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getGoogleLink>>, ErrorResponse>;
    }


export const getGetGoogleLinkQueryOptions = <TData = Awaited<ReturnType<typeof getGoogleLink>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetGoogleLinkQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getGoogleLink>>> = ({ signal }) => getGoogleLink(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> }
}

export type GetGoogleLinkQueryResult = NonNullable<Awaited<ReturnType<typeof getGoogleLink>>>
export type GetGoogleLinkQueryError = ErrorResponse


/**
 * Only the signed-in user can read their link status.
 * @summary Get Google Link
 */
export function useGetGoogleLink<TData = Awaited<ReturnType<typeof getGoogleLink>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getGoogleLink>>,
          TError,
          Awaited<ReturnType<typeof getGoogleLink>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> }
/**
 * Only the signed-in user can read their link status.
 * @summary Get Google Link
 */
export function useGetGoogleLink<TData = Awaited<ReturnType<typeof getGoogleLink>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getGoogleLink>>,
          TError,
          Awaited<ReturnType<typeof getGoogleLink>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> }
/**
 * Only the signed-in user can read their link status.
 * @summary Get Google Link
 */
export function useGetGoogleLink<TData = Awaited<ReturnType<typeof getGoogleLink>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> }
/**
 * Only the signed-in user can read their link status.
 * @summary Get Google Link
 */
export function useGetGoogleLink<TData = Awaited<ReturnType<typeof getGoogleLink>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGoogleLink>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> } {

  const queryOptions = getGetGoogleLinkQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getGoogleLink>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Link a fresh Google identity to a signed-in account with the same verified email address. A subject can be linked to one account only.
 * @summary Link Google Account
 */
export const linkGoogleAccount = (
    googleCredential: GoogleCredential,
 signal?: AbortSignal
) => {


      return request<void>(
      {url: `/api/v1/account/google`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: googleCredential, signal
    },
      );
    }




export const getLinkGoogleAccountMutationKey = () => ['linkGoogleAccount'] as const;

export const getLinkGoogleAccountMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof linkGoogleAccount>>, TError,LinkGoogleAccountMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof linkGoogleAccount>>, TError,LinkGoogleAccountMutationVariables, TContext> => {

const mutationKey = getLinkGoogleAccountMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof linkGoogleAccount>>, LinkGoogleAccountMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  linkGoogleAccount(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type LinkGoogleAccountMutationResult = NonNullable<Awaited<ReturnType<typeof linkGoogleAccount>>>
    export type LinkGoogleAccountMutationBody = GoogleCredential
    export type LinkGoogleAccountMutationError = ErrorResponse
    export type LinkGoogleAccountMutationVariables = {data: GoogleCredential}

    /**
 * Link a fresh Google identity to a signed-in account with the same verified email address. A subject can be linked to one account only.
 * @summary Link Google Account
 */
export const useLinkGoogleAccount = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof linkGoogleAccount>>, TError,LinkGoogleAccountMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof linkGoogleAccount>>,
        TError,
        LinkGoogleAccountMutationVariables,
        TContext
      > => {
      return useMutation(getLinkGoogleAccountMutationOptions(options), queryClient);
    }

/**
 * Require the current local password to avoid locking the user out. Revoke other sessions.
 * @summary Unlink Google Account
 */
export const unlinkGoogleAccount = (
    unlinkGoogleBody: UnlinkGoogleBody,
 signal?: AbortSignal
) => {


      return request<void>(
      {url: `/api/v1/account/google`, method: 'DELETE',
      headers: {'Content-Type': 'application/json', },
      data: unlinkGoogleBody, signal
    },
      );
    }




export const getUnlinkGoogleAccountMutationKey = () => ['unlinkGoogleAccount'] as const;

export const getUnlinkGoogleAccountMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unlinkGoogleAccount>>, TError,UnlinkGoogleAccountMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof unlinkGoogleAccount>>, TError,UnlinkGoogleAccountMutationVariables, TContext> => {

const mutationKey = getUnlinkGoogleAccountMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof unlinkGoogleAccount>>, UnlinkGoogleAccountMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  unlinkGoogleAccount(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UnlinkGoogleAccountMutationResult = NonNullable<Awaited<ReturnType<typeof unlinkGoogleAccount>>>
    export type UnlinkGoogleAccountMutationBody = UnlinkGoogleBody
    export type UnlinkGoogleAccountMutationError = ErrorResponse
    export type UnlinkGoogleAccountMutationVariables = {data: UnlinkGoogleBody}

    /**
 * Require the current local password to avoid locking the user out. Revoke other sessions.
 * @summary Unlink Google Account
 */
export const useUnlinkGoogleAccount = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unlinkGoogleAccount>>, TError,UnlinkGoogleAccountMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof unlinkGoogleAccount>>,
        TError,
        UnlinkGoogleAccountMutationVariables,
        TContext
      > => {
      return useMutation(getUnlinkGoogleAccountMutationOptions(options), queryClient);
    }

/**
 * @summary List Honors
 */
export const listHonors = (

 signal?: AbortSignal
) => {


      return request<HonorAward[]>(
      {url: `/api/v1/honors`, method: 'GET', signal
    },
      );
    }




export const getListHonorsQueryKey = () => {
    const queryKey = [
    `/api/v1/honors`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listHonors>>, ErrorResponse>;
    }


export const getListHonorsQueryOptions = <TData = Awaited<ReturnType<typeof listHonors>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListHonorsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listHonors>>> = ({ signal }) => listHonors(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> }
}

export type ListHonorsQueryResult = NonNullable<Awaited<ReturnType<typeof listHonors>>>
export type ListHonorsQueryError = ErrorResponse


/** @summary List Honors */
export function useListHonors<TData = Awaited<ReturnType<typeof listHonors>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonors>>,
          TError,
          Awaited<ReturnType<typeof listHonors>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> }
/** @summary List Honors */
export function useListHonors<TData = Awaited<ReturnType<typeof listHonors>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonors>>,
          TError,
          Awaited<ReturnType<typeof listHonors>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> }
/** @summary List Honors */
export function useListHonors<TData = Awaited<ReturnType<typeof listHonors>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> }
/** @summary List Honors */
export function useListHonors<TData = Awaited<ReturnType<typeof listHonors>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonors>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> } {

  const queryOptions = getListHonorsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonors>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Get Honor
 */
export const getHonor = (
    id: string,
 signal?: AbortSignal
) => {


      return request<HonorAward>(
      {url: `/api/v1/honors/${id}`, method: 'GET', signal
    },
      );
    }




export const getGetHonorQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/honors/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getHonor>>, ErrorResponse>;
    }


export const getGetHonorQueryOptions = <TData = Awaited<ReturnType<typeof getHonor>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetHonorQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getHonor>>> = ({ signal }) => getHonor(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> }
}

export type GetHonorQueryResult = NonNullable<Awaited<ReturnType<typeof getHonor>>>
export type GetHonorQueryError = ErrorResponse


/** @summary Get Honor */
export function useGetHonor<TData = Awaited<ReturnType<typeof getHonor>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonor>>,
          TError,
          Awaited<ReturnType<typeof getHonor>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> }
/** @summary Get Honor */
export function useGetHonor<TData = Awaited<ReturnType<typeof getHonor>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonor>>,
          TError,
          Awaited<ReturnType<typeof getHonor>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> }
/** @summary Get Honor */
export function useGetHonor<TData = Awaited<ReturnType<typeof getHonor>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> }
/** @summary Get Honor */
export function useGetHonor<TData = Awaited<ReturnType<typeof getHonor>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonor>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> } {

  const queryOptions = getGetHonorQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonor>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Respond Honor Tag
 */
export const respondHonorTag = (
    id: string,
    honorTag: HonorTag,
 signal?: AbortSignal
) => {


      return request<HonorRecord>(
      {url: `/api/v1/honors/${id}/tag`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: honorTag, signal
    },
      );
    }




export const getRespondHonorTagMutationKey = () => ['respondHonorTag'] as const;

export const getRespondHonorTagMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof respondHonorTag>>, TError,RespondHonorTagMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof respondHonorTag>>, TError,RespondHonorTagMutationVariables, TContext> => {

const mutationKey = getRespondHonorTagMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof respondHonorTag>>, RespondHonorTagMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  respondHonorTag(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RespondHonorTagMutationResult = NonNullable<Awaited<ReturnType<typeof respondHonorTag>>>
    export type RespondHonorTagMutationBody = HonorTag
    export type RespondHonorTagMutationError = ErrorResponse
    export type RespondHonorTagMutationVariables = {id: string;data: HonorTag}

    /** @summary Respond Honor Tag */
export const useRespondHonorTag = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof respondHonorTag>>, TError,RespondHonorTagMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof respondHonorTag>>,
        TError,
        RespondHonorTagMutationVariables,
        TContext
      > => {
      return useMutation(getRespondHonorTagMutationOptions(options), queryClient);
    }

/**
 * @summary List Honor Teams
 */
export const listHonorTeams = (
    params?: ListHonorTeamsParams,
 signal?: AbortSignal
) => {


      return request<HonorTeam[]>(
      {url: `/api/v1/teams`, method: 'GET',
        params, signal
    },
      );
    }




export const getListHonorTeamsQueryKey = (params?: ListHonorTeamsParams,) => {
    const queryKey = [
    `/api/v1/teams`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listHonorTeams>>, ErrorResponse>;
    }


export const getListHonorTeamsQueryOptions = <TData = Awaited<ReturnType<typeof listHonorTeams>>, TError = ErrorResponse>(params?: ListHonorTeamsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListHonorTeamsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listHonorTeams>>> = ({ signal }) => listHonorTeams(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> }
}

export type ListHonorTeamsQueryResult = NonNullable<Awaited<ReturnType<typeof listHonorTeams>>>
export type ListHonorTeamsQueryError = ErrorResponse


/** @summary List Honor Teams */
export function useListHonorTeams<TData = Awaited<ReturnType<typeof listHonorTeams>>, TError = ErrorResponse>(
 params: undefined |  ListHonorTeamsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorTeams>>,
          TError,
          Awaited<ReturnType<typeof listHonorTeams>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> }
/** @summary List Honor Teams */
export function useListHonorTeams<TData = Awaited<ReturnType<typeof listHonorTeams>>, TError = ErrorResponse>(
 params?: ListHonorTeamsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorTeams>>,
          TError,
          Awaited<ReturnType<typeof listHonorTeams>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> }
/** @summary List Honor Teams */
export function useListHonorTeams<TData = Awaited<ReturnType<typeof listHonorTeams>>, TError = ErrorResponse>(
 params?: ListHonorTeamsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> }
/** @summary List Honor Teams */
export function useListHonorTeams<TData = Awaited<ReturnType<typeof listHonorTeams>>, TError = ErrorResponse>(
 params?: ListHonorTeamsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorTeams>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> } {

  const queryOptions = getListHonorTeamsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorTeams>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary List Honor Claims
 */
export const listHonorClaims = (

 signal?: AbortSignal
) => {


      return request<HonorClaim[]>(
      {url: `/api/v1/claims`, method: 'GET', signal
    },
      );
    }




export const getListHonorClaimsQueryKey = () => {
    const queryKey = [
    `/api/v1/claims`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listHonorClaims>>, ErrorResponse>;
    }


export const getListHonorClaimsQueryOptions = <TData = Awaited<ReturnType<typeof listHonorClaims>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListHonorClaimsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listHonorClaims>>> = ({ signal }) => listHonorClaims(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> }
}

export type ListHonorClaimsQueryResult = NonNullable<Awaited<ReturnType<typeof listHonorClaims>>>
export type ListHonorClaimsQueryError = ErrorResponse


/** @summary List Honor Claims */
export function useListHonorClaims<TData = Awaited<ReturnType<typeof listHonorClaims>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorClaims>>,
          TError,
          Awaited<ReturnType<typeof listHonorClaims>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> }
/** @summary List Honor Claims */
export function useListHonorClaims<TData = Awaited<ReturnType<typeof listHonorClaims>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorClaims>>,
          TError,
          Awaited<ReturnType<typeof listHonorClaims>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> }
/** @summary List Honor Claims */
export function useListHonorClaims<TData = Awaited<ReturnType<typeof listHonorClaims>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> }
/** @summary List Honor Claims */
export function useListHonorClaims<TData = Awaited<ReturnType<typeof listHonorClaims>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorClaims>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> } {

  const queryOptions = getListHonorClaimsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorClaims>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Submit Honor Claim
 */
export const submitHonorClaim = (
    honorClaimInput: HonorClaimInput,
 signal?: AbortSignal
) => {


      return request<HonorRecord>(
      {url: `/api/v1/claims`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: honorClaimInput, signal
    },
      );
    }




export const getSubmitHonorClaimMutationKey = () => ['submitHonorClaim'] as const;

export const getSubmitHonorClaimMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitHonorClaim>>, TError,SubmitHonorClaimMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof submitHonorClaim>>, TError,SubmitHonorClaimMutationVariables, TContext> => {

const mutationKey = getSubmitHonorClaimMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof submitHonorClaim>>, SubmitHonorClaimMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  submitHonorClaim(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SubmitHonorClaimMutationResult = NonNullable<Awaited<ReturnType<typeof submitHonorClaim>>>
    export type SubmitHonorClaimMutationBody = HonorClaimInput
    export type SubmitHonorClaimMutationError = ErrorResponse
    export type SubmitHonorClaimMutationVariables = {data: HonorClaimInput}

    /** @summary Submit Honor Claim */
export const useSubmitHonorClaim = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitHonorClaim>>, TError,SubmitHonorClaimMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof submitHonorClaim>>,
        TError,
        SubmitHonorClaimMutationVariables,
        TContext
      > => {
      return useMutation(getSubmitHonorClaimMutationOptions(options), queryClient);
    }

/**
 * @summary Review Queue
 */
export const reviewQueue = (

 signal?: AbortSignal
) => {


      return request<HonorClaim[]>(
      {url: `/api/v1/manage/claims`, method: 'GET', signal
    },
      );
    }




export const getReviewQueueQueryKey = () => {
    const queryKey = [
    `/api/v1/manage/claims`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof reviewQueue>>, ErrorResponse>;
    }


export const getReviewQueueQueryOptions = <TData = Awaited<ReturnType<typeof reviewQueue>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getReviewQueueQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof reviewQueue>>> = ({ signal }) => reviewQueue(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> }
}

export type ReviewQueueQueryResult = NonNullable<Awaited<ReturnType<typeof reviewQueue>>>
export type ReviewQueueQueryError = ErrorResponse


/** @summary Review Queue */
export function useReviewQueue<TData = Awaited<ReturnType<typeof reviewQueue>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof reviewQueue>>,
          TError,
          Awaited<ReturnType<typeof reviewQueue>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> }
/** @summary Review Queue */
export function useReviewQueue<TData = Awaited<ReturnType<typeof reviewQueue>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof reviewQueue>>,
          TError,
          Awaited<ReturnType<typeof reviewQueue>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> }
/** @summary Review Queue */
export function useReviewQueue<TData = Awaited<ReturnType<typeof reviewQueue>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> }
/** @summary Review Queue */
export function useReviewQueue<TData = Awaited<ReturnType<typeof reviewQueue>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQueue>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> } {

  const queryOptions = getReviewQueueQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQueue>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Get Honor Evidence
 */
export const getHonorEvidence = (
    id: string,
 signal?: AbortSignal
) => {


      return request<HonorEvidence>(
      {url: `/api/v1/claims/${id}/evidence`, method: 'GET', signal
    },
      );
    }




export const getGetHonorEvidenceQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/claims/${id}/evidence`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getHonorEvidence>>, ErrorResponse>;
    }


export const getGetHonorEvidenceQueryOptions = <TData = Awaited<ReturnType<typeof getHonorEvidence>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetHonorEvidenceQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getHonorEvidence>>> = ({ signal }) => getHonorEvidence(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> }
}

export type GetHonorEvidenceQueryResult = NonNullable<Awaited<ReturnType<typeof getHonorEvidence>>>
export type GetHonorEvidenceQueryError = ErrorResponse


/** @summary Get Honor Evidence */
export function useGetHonorEvidence<TData = Awaited<ReturnType<typeof getHonorEvidence>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonorEvidence>>,
          TError,
          Awaited<ReturnType<typeof getHonorEvidence>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> }
/** @summary Get Honor Evidence */
export function useGetHonorEvidence<TData = Awaited<ReturnType<typeof getHonorEvidence>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonorEvidence>>,
          TError,
          Awaited<ReturnType<typeof getHonorEvidence>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> }
/** @summary Get Honor Evidence */
export function useGetHonorEvidence<TData = Awaited<ReturnType<typeof getHonorEvidence>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> }
/** @summary Get Honor Evidence */
export function useGetHonorEvidence<TData = Awaited<ReturnType<typeof getHonorEvidence>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorEvidence>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> } {

  const queryOptions = getGetHonorEvidenceQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorEvidence>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Review Honor Claim
 */
export const reviewHonorClaim = (
    id: string,
    honorReview: HonorReview,
 signal?: AbortSignal
) => {


      return request<HonorRecord>(
      {url: `/api/v1/claims/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: honorReview, signal
    },
      );
    }




export const getReviewHonorClaimMutationKey = () => ['reviewHonorClaim'] as const;

export const getReviewHonorClaimMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewHonorClaim>>, TError,ReviewHonorClaimMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewHonorClaim>>, TError,ReviewHonorClaimMutationVariables, TContext> => {

const mutationKey = getReviewHonorClaimMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewHonorClaim>>, ReviewHonorClaimMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  reviewHonorClaim(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReviewHonorClaimMutationResult = NonNullable<Awaited<ReturnType<typeof reviewHonorClaim>>>
    export type ReviewHonorClaimMutationBody = HonorReview
    export type ReviewHonorClaimMutationError = ErrorResponse
    export type ReviewHonorClaimMutationVariables = {id: string;data: HonorReview}

    /** @summary Review Honor Claim */
export const useReviewHonorClaim = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewHonorClaim>>, TError,ReviewHonorClaimMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewHonorClaim>>,
        TError,
        ReviewHonorClaimMutationVariables,
        TContext
      > => {
      return useMutation(getReviewHonorClaimMutationOptions(options), queryClient);
    }

/**
 * One leaderboard, ordered by score then ID. Ties share a rank. Only learners in the selected school count. Signed-in learners also see their own position when outside the page.
 * @summary Get Individual Standings
 */
export const getIndividualStandings = (
    params?: GetIndividualStandingsParams,
 signal?: AbortSignal
) => {


      return request<StandingPage>(
      {url: `/api/v1/rankings/individual`, method: 'GET',
        params, signal
    },
      );
    }




export const getGetIndividualStandingsQueryKey = (params?: GetIndividualStandingsParams,) => {
    const queryKey = [
    `/api/v1/rankings/individual`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getIndividualStandings>>, ErrorResponse>;
    }


export const getGetIndividualStandingsQueryOptions = <TData = Awaited<ReturnType<typeof getIndividualStandings>>, TError = ErrorResponse>(params?: GetIndividualStandingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIndividualStandingsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIndividualStandings>>> = ({ signal }) => getIndividualStandings(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> }
}

export type GetIndividualStandingsQueryResult = NonNullable<Awaited<ReturnType<typeof getIndividualStandings>>>
export type GetIndividualStandingsQueryError = ErrorResponse


/**
 * One leaderboard, ordered by score then ID. Ties share a rank. Only learners in the selected school count. Signed-in learners also see their own position when outside the page.
 * @summary Get Individual Standings
 */
export function useGetIndividualStandings<TData = Awaited<ReturnType<typeof getIndividualStandings>>, TError = ErrorResponse>(
 params: undefined |  GetIndividualStandingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIndividualStandings>>,
          TError,
          Awaited<ReturnType<typeof getIndividualStandings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> }
/**
 * One leaderboard, ordered by score then ID. Ties share a rank. Only learners in the selected school count. Signed-in learners also see their own position when outside the page.
 * @summary Get Individual Standings
 */
export function useGetIndividualStandings<TData = Awaited<ReturnType<typeof getIndividualStandings>>, TError = ErrorResponse>(
 params?: GetIndividualStandingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIndividualStandings>>,
          TError,
          Awaited<ReturnType<typeof getIndividualStandings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> }
/**
 * One leaderboard, ordered by score then ID. Ties share a rank. Only learners in the selected school count. Signed-in learners also see their own position when outside the page.
 * @summary Get Individual Standings
 */
export function useGetIndividualStandings<TData = Awaited<ReturnType<typeof getIndividualStandings>>, TError = ErrorResponse>(
 params?: GetIndividualStandingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> }
/**
 * One leaderboard, ordered by score then ID. Ties share a rank. Only learners in the selected school count. Signed-in learners also see their own position when outside the page.
 * @summary Get Individual Standings
 */
export function useGetIndividualStandings<TData = Awaited<ReturnType<typeof getIndividualStandings>>, TError = ErrorResponse>(
 params?: GetIndividualStandingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIndividualStandings>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> } {

  const queryOptions = getGetIndividualStandingsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getIndividualStandings>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary List Honor Rankings
 */
export const listHonorRankings = (

 signal?: AbortSignal
) => {


      return request<HonorRanking[]>(
      {url: `/api/v1/rankings`, method: 'GET', signal
    },
      );
    }




export const getListHonorRankingsQueryKey = () => {
    const queryKey = [
    `/api/v1/rankings`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listHonorRankings>>, ErrorResponse>;
    }


export const getListHonorRankingsQueryOptions = <TData = Awaited<ReturnType<typeof listHonorRankings>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListHonorRankingsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listHonorRankings>>> = ({ signal }) => listHonorRankings(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> }
}

export type ListHonorRankingsQueryResult = NonNullable<Awaited<ReturnType<typeof listHonorRankings>>>
export type ListHonorRankingsQueryError = ErrorResponse


/** @summary List Honor Rankings */
export function useListHonorRankings<TData = Awaited<ReturnType<typeof listHonorRankings>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorRankings>>,
          TError,
          Awaited<ReturnType<typeof listHonorRankings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> }
/** @summary List Honor Rankings */
export function useListHonorRankings<TData = Awaited<ReturnType<typeof listHonorRankings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorRankings>>,
          TError,
          Awaited<ReturnType<typeof listHonorRankings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> }
/** @summary List Honor Rankings */
export function useListHonorRankings<TData = Awaited<ReturnType<typeof listHonorRankings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> }
/** @summary List Honor Rankings */
export function useListHonorRankings<TData = Awaited<ReturnType<typeof listHonorRankings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorRankings>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> } {

  const queryOptions = getListHonorRankingsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorRankings>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary List Honor Points
 */
export const listHonorPoints = (

 signal?: AbortSignal
) => {


      return request<HonorTransaction[]>(
      {url: `/api/v1/points`, method: 'GET', signal
    },
      );
    }




export const getListHonorPointsQueryKey = () => {
    const queryKey = [
    `/api/v1/points`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listHonorPoints>>, ErrorResponse>;
    }


export const getListHonorPointsQueryOptions = <TData = Awaited<ReturnType<typeof listHonorPoints>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListHonorPointsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listHonorPoints>>> = ({ signal }) => listHonorPoints(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> }
}

export type ListHonorPointsQueryResult = NonNullable<Awaited<ReturnType<typeof listHonorPoints>>>
export type ListHonorPointsQueryError = ErrorResponse


/** @summary List Honor Points */
export function useListHonorPoints<TData = Awaited<ReturnType<typeof listHonorPoints>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorPoints>>,
          TError,
          Awaited<ReturnType<typeof listHonorPoints>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> }
/** @summary List Honor Points */
export function useListHonorPoints<TData = Awaited<ReturnType<typeof listHonorPoints>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listHonorPoints>>,
          TError,
          Awaited<ReturnType<typeof listHonorPoints>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> }
/** @summary List Honor Points */
export function useListHonorPoints<TData = Awaited<ReturnType<typeof listHonorPoints>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> }
/** @summary List Honor Points */
export function useListHonorPoints<TData = Awaited<ReturnType<typeof listHonorPoints>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listHonorPoints>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> } {

  const queryOptions = getListHonorPointsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listHonorPoints>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Get Honor Collection
 */
export const getHonorCollection = (

 signal?: AbortSignal
) => {


      return request<HonorCollection>(
      {url: `/api/v1/collection`, method: 'GET', signal
    },
      );
    }




export const getGetHonorCollectionQueryKey = () => {
    const queryKey = [
    `/api/v1/collection`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getHonorCollection>>, ErrorResponse>;
    }


export const getGetHonorCollectionQueryOptions = <TData = Awaited<ReturnType<typeof getHonorCollection>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetHonorCollectionQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getHonorCollection>>> = ({ signal }) => getHonorCollection(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> }
}

export type GetHonorCollectionQueryResult = NonNullable<Awaited<ReturnType<typeof getHonorCollection>>>
export type GetHonorCollectionQueryError = ErrorResponse


/** @summary Get Honor Collection */
export function useGetHonorCollection<TData = Awaited<ReturnType<typeof getHonorCollection>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonorCollection>>,
          TError,
          Awaited<ReturnType<typeof getHonorCollection>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> }
/** @summary Get Honor Collection */
export function useGetHonorCollection<TData = Awaited<ReturnType<typeof getHonorCollection>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getHonorCollection>>,
          TError,
          Awaited<ReturnType<typeof getHonorCollection>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> }
/** @summary Get Honor Collection */
export function useGetHonorCollection<TData = Awaited<ReturnType<typeof getHonorCollection>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> }
/** @summary Get Honor Collection */
export function useGetHonorCollection<TData = Awaited<ReturnType<typeof getHonorCollection>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getHonorCollection>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> } {

  const queryOptions = getGetHonorCollectionQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getHonorCollection>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Equip Honor Items
 */
export const equipHonorItems = (
    honorEquipment: HonorEquipment,
 signal?: AbortSignal
) => {


      return request<HonorEquipment>(
      {url: `/api/v1/collection`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: honorEquipment, signal
    },
      );
    }




export const getEquipHonorItemsMutationKey = () => ['equipHonorItems'] as const;

export const getEquipHonorItemsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof equipHonorItems>>, TError,EquipHonorItemsMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof equipHonorItems>>, TError,EquipHonorItemsMutationVariables, TContext> => {

const mutationKey = getEquipHonorItemsMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof equipHonorItems>>, EquipHonorItemsMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  equipHonorItems(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type EquipHonorItemsMutationResult = NonNullable<Awaited<ReturnType<typeof equipHonorItems>>>
    export type EquipHonorItemsMutationBody = HonorEquipment
    export type EquipHonorItemsMutationError = ErrorResponse
    export type EquipHonorItemsMutationVariables = {data: HonorEquipment}

    /** @summary Equip Honor Items */
export const useEquipHonorItems = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof equipHonorItems>>, TError,EquipHonorItemsMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof equipHonorItems>>,
        TError,
        EquipHonorItemsMutationVariables,
        TContext
      > => {
      return useMutation(getEquipHonorItemsMutationOptions(options), queryClient);
    }

/**
 * @summary List Sets
 */
export const listSets = (

 signal?: AbortSignal
) => {


      return request<SetList>(
      {url: `/api/v1/sets`, method: 'GET', signal
    },
      );
    }




export const getListSetsQueryKey = () => {
    const queryKey = [
    `/api/v1/sets`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listSets>>, ErrorResponse>;
    }


export const getListSetsQueryOptions = <TData = Awaited<ReturnType<typeof listSets>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListSetsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listSets>>> = ({ signal }) => listSets(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> }
}

export type ListSetsQueryResult = NonNullable<Awaited<ReturnType<typeof listSets>>>
export type ListSetsQueryError = ErrorResponse


/** @summary List Sets */
export function useListSets<TData = Awaited<ReturnType<typeof listSets>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSets>>,
          TError,
          Awaited<ReturnType<typeof listSets>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> }
/** @summary List Sets */
export function useListSets<TData = Awaited<ReturnType<typeof listSets>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSets>>,
          TError,
          Awaited<ReturnType<typeof listSets>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> }
/** @summary List Sets */
export function useListSets<TData = Awaited<ReturnType<typeof listSets>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> }
/** @summary List Sets */
export function useListSets<TData = Awaited<ReturnType<typeof listSets>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSets>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> } {

  const queryOptions = getListSetsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listSets>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Lecturers can publish approved questions outside unpublished contests.
 * @summary Create Practice Set
 */
export const createPracticeSet = (
    practiceSetDraft: PracticeSetDraft,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/sets`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: practiceSetDraft, signal
    },
      );
    }




export const getCreatePracticeSetMutationKey = () => ['createPracticeSet'] as const;

export const getCreatePracticeSetMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPracticeSet>>, TError,CreatePracticeSetMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPracticeSet>>, TError,CreatePracticeSetMutationVariables, TContext> => {

const mutationKey = getCreatePracticeSetMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPracticeSet>>, CreatePracticeSetMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createPracticeSet(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreatePracticeSetMutationResult = NonNullable<Awaited<ReturnType<typeof createPracticeSet>>>
    export type CreatePracticeSetMutationBody = PracticeSetDraft
    export type CreatePracticeSetMutationError = ErrorResponse
    export type CreatePracticeSetMutationVariables = {data: PracticeSetDraft}

    /**
 * Lecturers can publish approved questions outside unpublished contests.
 * @summary Create Practice Set
 */
export const useCreatePracticeSet = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPracticeSet>>, TError,CreatePracticeSetMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPracticeSet>>,
        TError,
        CreatePracticeSetMutationVariables,
        TContext
      > => {
      return useMutation(getCreatePracticeSetMutationOptions(options), queryClient);
    }

/**
 * A published set in question order with personal progress, without answers.
 * @summary Get Practice Set
 */
export const getPracticeSet = (
    id: string,
 signal?: AbortSignal
) => {


      return request<PracticeSet>(
      {url: `/api/v1/sets/${id}`, method: 'GET', signal
    },
      );
    }




export const getGetPracticeSetQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/sets/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getPracticeSet>>, ErrorResponse>;
    }


export const getGetPracticeSetQueryOptions = <TData = Awaited<ReturnType<typeof getPracticeSet>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPracticeSetQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPracticeSet>>> = ({ signal }) => getPracticeSet(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> }
}

export type GetPracticeSetQueryResult = NonNullable<Awaited<ReturnType<typeof getPracticeSet>>>
export type GetPracticeSetQueryError = ErrorResponse


/**
 * A published set in question order with personal progress, without answers.
 * @summary Get Practice Set
 */
export function useGetPracticeSet<TData = Awaited<ReturnType<typeof getPracticeSet>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeSet>>,
          TError,
          Awaited<ReturnType<typeof getPracticeSet>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> }
/**
 * A published set in question order with personal progress, without answers.
 * @summary Get Practice Set
 */
export function useGetPracticeSet<TData = Awaited<ReturnType<typeof getPracticeSet>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeSet>>,
          TError,
          Awaited<ReturnType<typeof getPracticeSet>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> }
/**
 * A published set in question order with personal progress, without answers.
 * @summary Get Practice Set
 */
export function useGetPracticeSet<TData = Awaited<ReturnType<typeof getPracticeSet>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> }
/**
 * A published set in question order with personal progress, without answers.
 * @summary Get Practice Set
 */
export function useGetPracticeSet<TData = Awaited<ReturnType<typeof getPracticeSet>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeSet>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> } {

  const queryOptions = getGetPracticeSetQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeSet>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Save Set
 */
export const saveSet = (
    id: string,
    savePracticeSet: SavePracticeSet,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/sets/${id}`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: savePracticeSet, signal
    },
      );
    }




export const getSaveSetMutationKey = () => ['saveSet'] as const;

export const getSaveSetMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveSet>>, TError,SaveSetMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof saveSet>>, TError,SaveSetMutationVariables, TContext> => {

const mutationKey = getSaveSetMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof saveSet>>, SaveSetMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  saveSet(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SaveSetMutationResult = NonNullable<Awaited<ReturnType<typeof saveSet>>>
    export type SaveSetMutationBody = SavePracticeSet
    export type SaveSetMutationError = ErrorResponse
    export type SaveSetMutationVariables = {id: string;data: SavePracticeSet}

    /** @summary Save Set */
export const useSaveSet = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveSet>>, TError,SaveSetMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof saveSet>>,
        TError,
        SaveSetMutationVariables,
        TContext
      > => {
      return useMutation(getSaveSetMutationOptions(options), queryClient);
    }

/**
 * Published set metadata and question progress without prompts or solutions.
 * @summary Get Practice Catalog
 */
export const getPracticeCatalog = (

 signal?: AbortSignal
) => {


      return request<PracticeCatalog>(
      {url: `/api/v1/practice/catalog`, method: 'GET', signal
    },
      );
    }




export const getGetPracticeCatalogQueryKey = () => {
    const queryKey = [
    `/api/v1/practice/catalog`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, ErrorResponse>;
    }


export const getGetPracticeCatalogQueryOptions = <TData = Awaited<ReturnType<typeof getPracticeCatalog>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPracticeCatalogQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPracticeCatalog>>> = ({ signal }) => getPracticeCatalog(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> }
}

export type GetPracticeCatalogQueryResult = NonNullable<Awaited<ReturnType<typeof getPracticeCatalog>>>
export type GetPracticeCatalogQueryError = ErrorResponse


/**
 * Published set metadata and question progress without prompts or solutions.
 * @summary Get Practice Catalog
 */
export function useGetPracticeCatalog<TData = Awaited<ReturnType<typeof getPracticeCatalog>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeCatalog>>,
          TError,
          Awaited<ReturnType<typeof getPracticeCatalog>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> }
/**
 * Published set metadata and question progress without prompts or solutions.
 * @summary Get Practice Catalog
 */
export function useGetPracticeCatalog<TData = Awaited<ReturnType<typeof getPracticeCatalog>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeCatalog>>,
          TError,
          Awaited<ReturnType<typeof getPracticeCatalog>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> }
/**
 * Published set metadata and question progress without prompts or solutions.
 * @summary Get Practice Catalog
 */
export function useGetPracticeCatalog<TData = Awaited<ReturnType<typeof getPracticeCatalog>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> }
/**
 * Published set metadata and question progress without prompts or solutions.
 * @summary Get Practice Catalog
 */
export function useGetPracticeCatalog<TData = Awaited<ReturnType<typeof getPracticeCatalog>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeCatalog>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> } {

  const queryOptions = getGetPracticeCatalogQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeCatalog>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Daily question, five or ten quick questions, or the current learner’s latest mistakes. Answers are excluded.
 * @summary Get Practice Round
 */
export const getPracticeRound = (
    params: GetPracticeRoundParams,
 signal?: AbortSignal
) => {


      return request<QuestionList>(
      {url: `/api/v1/practice/round`, method: 'GET',
        params, signal
    },
      );
    }




export const getGetPracticeRoundQueryKey = (params?: GetPracticeRoundParams,) => {
    const queryKey = [
    `/api/v1/practice/round`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getPracticeRound>>, ErrorResponse>;
    }


export const getGetPracticeRoundQueryOptions = <TData = Awaited<ReturnType<typeof getPracticeRound>>, TError = ErrorResponse>(params: GetPracticeRoundParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPracticeRoundQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPracticeRound>>> = ({ signal }) => getPracticeRound(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> }
}

export type GetPracticeRoundQueryResult = NonNullable<Awaited<ReturnType<typeof getPracticeRound>>>
export type GetPracticeRoundQueryError = ErrorResponse


/**
 * Daily question, five or ten quick questions, or the current learner’s latest mistakes. Answers are excluded.
 * @summary Get Practice Round
 */
export function useGetPracticeRound<TData = Awaited<ReturnType<typeof getPracticeRound>>, TError = ErrorResponse>(
 params: GetPracticeRoundParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeRound>>,
          TError,
          Awaited<ReturnType<typeof getPracticeRound>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> }
/**
 * Daily question, five or ten quick questions, or the current learner’s latest mistakes. Answers are excluded.
 * @summary Get Practice Round
 */
export function useGetPracticeRound<TData = Awaited<ReturnType<typeof getPracticeRound>>, TError = ErrorResponse>(
 params: GetPracticeRoundParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPracticeRound>>,
          TError,
          Awaited<ReturnType<typeof getPracticeRound>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> }
/**
 * Daily question, five or ten quick questions, or the current learner’s latest mistakes. Answers are excluded.
 * @summary Get Practice Round
 */
export function useGetPracticeRound<TData = Awaited<ReturnType<typeof getPracticeRound>>, TError = ErrorResponse>(
 params: GetPracticeRoundParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> }
/**
 * Daily question, five or ten quick questions, or the current learner’s latest mistakes. Answers are excluded.
 * @summary Get Practice Round
 */
export function useGetPracticeRound<TData = Awaited<ReturnType<typeof getPracticeRound>>, TError = ErrorResponse>(
 params: GetPracticeRoundParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPracticeRound>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> } {

  const queryOptions = getGetPracticeRoundQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getPracticeRound>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Today's practice prompt in Vietnam time. A signed-in learner also receives their completion state and the most recently practiced unfinished set, if any. The response omits answers, options and solutions.
 * @summary Get Daily Practice
 */
export const getDailyPractice = (

 signal?: AbortSignal
) => {


      return request<DailyPractice>(
      {url: `/api/v1/practice/daily`, method: 'GET', signal
    },
      );
    }




export const getGetDailyPracticeQueryKey = () => {
    const queryKey = [
    `/api/v1/practice/daily`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getDailyPractice>>, ErrorResponse>;
    }


export const getGetDailyPracticeQueryOptions = <TData = Awaited<ReturnType<typeof getDailyPractice>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetDailyPracticeQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getDailyPractice>>> = ({ signal }) => getDailyPractice(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> }
}

export type GetDailyPracticeQueryResult = NonNullable<Awaited<ReturnType<typeof getDailyPractice>>>
export type GetDailyPracticeQueryError = ErrorResponse


/**
 * Today's practice prompt in Vietnam time. A signed-in learner also receives their completion state and the most recently practiced unfinished set, if any. The response omits answers, options and solutions.
 * @summary Get Daily Practice
 */
export function useGetDailyPractice<TData = Awaited<ReturnType<typeof getDailyPractice>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDailyPractice>>,
          TError,
          Awaited<ReturnType<typeof getDailyPractice>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> }
/**
 * Today's practice prompt in Vietnam time. A signed-in learner also receives their completion state and the most recently practiced unfinished set, if any. The response omits answers, options and solutions.
 * @summary Get Daily Practice
 */
export function useGetDailyPractice<TData = Awaited<ReturnType<typeof getDailyPractice>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDailyPractice>>,
          TError,
          Awaited<ReturnType<typeof getDailyPractice>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> }
/**
 * Today's practice prompt in Vietnam time. A signed-in learner also receives their completion state and the most recently practiced unfinished set, if any. The response omits answers, options and solutions.
 * @summary Get Daily Practice
 */
export function useGetDailyPractice<TData = Awaited<ReturnType<typeof getDailyPractice>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> }
/**
 * Today's practice prompt in Vietnam time. A signed-in learner also receives their completion state and the most recently practiced unfinished set, if any. The response omits answers, options and solutions.
 * @summary Get Daily Practice
 */
export function useGetDailyPractice<TData = Awaited<ReturnType<typeof getDailyPractice>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDailyPractice>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> } {

  const queryOptions = getGetDailyPracticeQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getDailyPractice>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Check Answer
 */
export const checkAnswer = (
    id: string,
    practiceInput: PracticeInput,
 signal?: AbortSignal
) => {


      return request<PracticeFeedback>(
      {url: `/api/v1/practice/${id}/check`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: practiceInput, signal
    },
      );
    }




export const getCheckAnswerMutationKey = () => ['checkAnswer'] as const;

export const getCheckAnswerMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof checkAnswer>>, TError,CheckAnswerMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof checkAnswer>>, TError,CheckAnswerMutationVariables, TContext> => {

const mutationKey = getCheckAnswerMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof checkAnswer>>, CheckAnswerMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  checkAnswer(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CheckAnswerMutationResult = NonNullable<Awaited<ReturnType<typeof checkAnswer>>>
    export type CheckAnswerMutationBody = PracticeInput
    export type CheckAnswerMutationError = ErrorResponse
    export type CheckAnswerMutationVariables = {id: string;data: PracticeInput}

    /** @summary Check Answer */
export const useCheckAnswer = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof checkAnswer>>, TError,CheckAnswerMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof checkAnswer>>,
        TError,
        CheckAnswerMutationVariables,
        TContext
      > => {
      return useMutation(getCheckAnswerMutationOptions(options), queryClient);
    }

/**
 * Lecturer-only question bank with search, review queue counts and paging.
 * @summary Get Question Page
 */
export const getQuestionPage = (
    params?: GetQuestionPageParams,
 signal?: AbortSignal
) => {


      return request<QuestionPage>(
      {url: `/api/v1/questions/page`, method: 'GET',
        params, signal
    },
      );
    }




export const getGetQuestionPageQueryKey = (params?: GetQuestionPageParams,) => {
    const queryKey = [
    `/api/v1/questions/page`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getQuestionPage>>, ErrorResponse>;
    }


export const getGetQuestionPageQueryOptions = <TData = Awaited<ReturnType<typeof getQuestionPage>>, TError = ErrorResponse>(params?: GetQuestionPageParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetQuestionPageQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getQuestionPage>>> = ({ signal }) => getQuestionPage(params, signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> }
}

export type GetQuestionPageQueryResult = NonNullable<Awaited<ReturnType<typeof getQuestionPage>>>
export type GetQuestionPageQueryError = ErrorResponse


/**
 * Lecturer-only question bank with search, review queue counts and paging.
 * @summary Get Question Page
 */
export function useGetQuestionPage<TData = Awaited<ReturnType<typeof getQuestionPage>>, TError = ErrorResponse>(
 params: undefined |  GetQuestionPageParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getQuestionPage>>,
          TError,
          Awaited<ReturnType<typeof getQuestionPage>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> }
/**
 * Lecturer-only question bank with search, review queue counts and paging.
 * @summary Get Question Page
 */
export function useGetQuestionPage<TData = Awaited<ReturnType<typeof getQuestionPage>>, TError = ErrorResponse>(
 params?: GetQuestionPageParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getQuestionPage>>,
          TError,
          Awaited<ReturnType<typeof getQuestionPage>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> }
/**
 * Lecturer-only question bank with search, review queue counts and paging.
 * @summary Get Question Page
 */
export function useGetQuestionPage<TData = Awaited<ReturnType<typeof getQuestionPage>>, TError = ErrorResponse>(
 params?: GetQuestionPageParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> }
/**
 * Lecturer-only question bank with search, review queue counts and paging.
 * @summary Get Question Page
 */
export function useGetQuestionPage<TData = Awaited<ReturnType<typeof getQuestionPage>>, TError = ErrorResponse>(
 params?: GetQuestionPageParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getQuestionPage>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> } {

  const queryOptions = getGetQuestionPageQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getQuestionPage>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Review Questions
 */
export const reviewQuestions = (

 signal?: AbortSignal
) => {


      return request<QuestionList>(
      {url: `/api/v1/questions`, method: 'GET', signal
    },
      );
    }




export const getReviewQuestionsQueryKey = () => {
    const queryKey = [
    `/api/v1/questions`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof reviewQuestions>>, ErrorResponse>;
    }


export const getReviewQuestionsQueryOptions = <TData = Awaited<ReturnType<typeof reviewQuestions>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getReviewQuestionsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof reviewQuestions>>> = ({ signal }) => reviewQuestions(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> }
}

export type ReviewQuestionsQueryResult = NonNullable<Awaited<ReturnType<typeof reviewQuestions>>>
export type ReviewQuestionsQueryError = ErrorResponse


/** @summary Review Questions */
export function useReviewQuestions<TData = Awaited<ReturnType<typeof reviewQuestions>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof reviewQuestions>>,
          TError,
          Awaited<ReturnType<typeof reviewQuestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> }
/** @summary Review Questions */
export function useReviewQuestions<TData = Awaited<ReturnType<typeof reviewQuestions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof reviewQuestions>>,
          TError,
          Awaited<ReturnType<typeof reviewQuestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> }
/** @summary Review Questions */
export function useReviewQuestions<TData = Awaited<ReturnType<typeof reviewQuestions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> }
/** @summary Review Questions */
export function useReviewQuestions<TData = Awaited<ReturnType<typeof reviewQuestions>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof reviewQuestions>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> } {

  const queryOptions = getReviewQuestionsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof reviewQuestions>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Create Question
 */
export const createQuestion = (
    questionDraft: QuestionDraft,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/questions`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: questionDraft, signal
    },
      );
    }




export const getCreateQuestionMutationKey = () => ['createQuestion'] as const;

export const getCreateQuestionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createQuestion>>, TError,CreateQuestionMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createQuestion>>, TError,CreateQuestionMutationVariables, TContext> => {

const mutationKey = getCreateQuestionMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createQuestion>>, CreateQuestionMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createQuestion(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateQuestionMutationResult = NonNullable<Awaited<ReturnType<typeof createQuestion>>>
    export type CreateQuestionMutationBody = QuestionDraft
    export type CreateQuestionMutationError = ErrorResponse
    export type CreateQuestionMutationVariables = {data: QuestionDraft}

    /** @summary Create Question */
export const useCreateQuestion = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createQuestion>>, TError,CreateQuestionMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createQuestion>>,
        TError,
        CreateQuestionMutationVariables,
        TContext
      > => {
      return useMutation(getCreateQuestionMutationOptions(options), queryClient);
    }

/**
 * @summary Review Contribution
 */
export const reviewContribution = (
    id: string,
    questionReview: QuestionReview,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/questions/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: questionReview, signal
    },
      );
    }




export const getReviewContributionMutationKey = () => ['reviewContribution'] as const;

export const getReviewContributionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewContribution>>, TError,ReviewContributionMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewContribution>>, TError,ReviewContributionMutationVariables, TContext> => {

const mutationKey = getReviewContributionMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewContribution>>, ReviewContributionMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  reviewContribution(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReviewContributionMutationResult = NonNullable<Awaited<ReturnType<typeof reviewContribution>>>
    export type ReviewContributionMutationBody = QuestionReview
    export type ReviewContributionMutationError = ErrorResponse
    export type ReviewContributionMutationVariables = {id: string;data: QuestionReview}

    /** @summary Review Contribution */
export const useReviewContribution = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewContribution>>, TError,ReviewContributionMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewContribution>>,
        TError,
        ReviewContributionMutationVariables,
        TContext
      > => {
      return useMutation(getReviewContributionMutationOptions(options), queryClient);
    }

/**
 * @summary List Contests
 */
export const listContests = (

 signal?: AbortSignal
) => {


      return request<ContestList>(
      {url: `/api/v1/contests`, method: 'GET', signal
    },
      );
    }




export const getListContestsQueryKey = () => {
    const queryKey = [
    `/api/v1/contests`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listContests>>, ErrorResponse>;
    }


export const getListContestsQueryOptions = <TData = Awaited<ReturnType<typeof listContests>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListContestsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listContests>>> = ({ signal }) => listContests(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> }
}

export type ListContestsQueryResult = NonNullable<Awaited<ReturnType<typeof listContests>>>
export type ListContestsQueryError = ErrorResponse


/** @summary List Contests */
export function useListContests<TData = Awaited<ReturnType<typeof listContests>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listContests>>,
          TError,
          Awaited<ReturnType<typeof listContests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> }
/** @summary List Contests */
export function useListContests<TData = Awaited<ReturnType<typeof listContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listContests>>,
          TError,
          Awaited<ReturnType<typeof listContests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> }
/** @summary List Contests */
export function useListContests<TData = Awaited<ReturnType<typeof listContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> }
/** @summary List Contests */
export function useListContests<TData = Awaited<ReturnType<typeof listContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContests>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> } {

  const queryOptions = getListContestsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listContests>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Owned Contests
 */
export const ownedContests = (

 signal?: AbortSignal
) => {


      return request<ContestList>(
      {url: `/api/v1/manage/contests`, method: 'GET', signal
    },
      );
    }




export const getOwnedContestsQueryKey = () => {
    const queryKey = [
    `/api/v1/manage/contests`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof ownedContests>>, ErrorResponse>;
    }


export const getOwnedContestsQueryOptions = <TData = Awaited<ReturnType<typeof ownedContests>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getOwnedContestsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof ownedContests>>> = ({ signal }) => ownedContests(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> }
}

export type OwnedContestsQueryResult = NonNullable<Awaited<ReturnType<typeof ownedContests>>>
export type OwnedContestsQueryError = ErrorResponse


/** @summary Owned Contests */
export function useOwnedContests<TData = Awaited<ReturnType<typeof ownedContests>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof ownedContests>>,
          TError,
          Awaited<ReturnType<typeof ownedContests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> }
/** @summary Owned Contests */
export function useOwnedContests<TData = Awaited<ReturnType<typeof ownedContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof ownedContests>>,
          TError,
          Awaited<ReturnType<typeof ownedContests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> }
/** @summary Owned Contests */
export function useOwnedContests<TData = Awaited<ReturnType<typeof ownedContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> }
/** @summary Owned Contests */
export function useOwnedContests<TData = Awaited<ReturnType<typeof ownedContests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof ownedContests>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> } {

  const queryOptions = getOwnedContestsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof ownedContests>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Each approved question must be available to this lecturer, belong to the subject and occur only once. A question reserved by an unpublished contest cannot be assigned to another contest.
 * @summary Create Contest
 */
export const createContest = (
    contestDraft: ContestDraft,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/manage/contests`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contestDraft, signal
    },
      );
    }




export const getCreateContestMutationKey = () => ['createContest'] as const;

export const getCreateContestMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContest>>, TError,CreateContestMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createContest>>, TError,CreateContestMutationVariables, TContext> => {

const mutationKey = getCreateContestMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createContest>>, CreateContestMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createContest(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateContestMutationResult = NonNullable<Awaited<ReturnType<typeof createContest>>>
    export type CreateContestMutationBody = ContestDraft
    export type CreateContestMutationError = ErrorResponse
    export type CreateContestMutationVariables = {data: ContestDraft}

    /**
 * Each approved question must be available to this lecturer, belong to the subject and occur only once. A question reserved by an unpublished contest cannot be assigned to another contest.
 * @summary Create Contest
 */
export const useCreateContest = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContest>>, TError,CreateContestMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createContest>>,
        TError,
        CreateContestMutationVariables,
        TContext
      > => {
      return useMutation(getCreateContestMutationOptions(options), queryClient);
    }

/**
 * @summary Open Registration
 */
export const openRegistration = (
    id: string,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/manage/contests/${id}/open`, method: 'POST', signal
    },
      );
    }




export const getOpenRegistrationMutationKey = () => ['openRegistration'] as const;

export const getOpenRegistrationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof openRegistration>>, TError,OpenRegistrationMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof openRegistration>>, TError,OpenRegistrationMutationVariables, TContext> => {

const mutationKey = getOpenRegistrationMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof openRegistration>>, OpenRegistrationMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  openRegistration(id,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type OpenRegistrationMutationResult = NonNullable<Awaited<ReturnType<typeof openRegistration>>>

    export type OpenRegistrationMutationError = ErrorResponse
    export type OpenRegistrationMutationVariables = {id: string}

    /** @summary Open Registration */
export const useOpenRegistration = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof openRegistration>>, TError,OpenRegistrationMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof openRegistration>>,
        TError,
        OpenRegistrationMutationVariables,
        TContext
      > => {
      return useMutation(getOpenRegistrationMutationOptions(options), queryClient);
    }

/**
 * @summary Enroll Contest
 */
export const enrollContest = (
    id: string,
    contestEnrollment: ContestEnrollment,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/contests/${id}/registration`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contestEnrollment, signal
    },
      );
    }




export const getEnrollContestMutationKey = () => ['enrollContest'] as const;

export const getEnrollContestMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof enrollContest>>, TError,EnrollContestMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof enrollContest>>, TError,EnrollContestMutationVariables, TContext> => {

const mutationKey = getEnrollContestMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof enrollContest>>, EnrollContestMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  enrollContest(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type EnrollContestMutationResult = NonNullable<Awaited<ReturnType<typeof enrollContest>>>
    export type EnrollContestMutationBody = ContestEnrollment
    export type EnrollContestMutationError = ErrorResponse
    export type EnrollContestMutationVariables = {id: string;data: ContestEnrollment}

    /** @summary Enroll Contest */
export const useEnrollContest = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof enrollContest>>, TError,EnrollContestMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof enrollContest>>,
        TError,
        EnrollContestMutationVariables,
        TContext
      > => {
      return useMutation(getEnrollContestMutationOptions(options), queryClient);
    }

/**
 * @summary Start Exam
 */
export const startExam = (
    id: string,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/exams/${id}/start`, method: 'POST', signal
    },
      );
    }




export const getStartExamMutationKey = () => ['startExam'] as const;

export const getStartExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startExam>>, TError,StartExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof startExam>>, TError,StartExamMutationVariables, TContext> => {

const mutationKey = getStartExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof startExam>>, StartExamMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  startExam(id,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type StartExamMutationResult = NonNullable<Awaited<ReturnType<typeof startExam>>>

    export type StartExamMutationError = ErrorResponse
    export type StartExamMutationVariables = {id: string}

    /** @summary Start Exam */
export const useStartExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startExam>>, TError,StartExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof startExam>>,
        TError,
        StartExamMutationVariables,
        TContext
      > => {
      return useMutation(getStartExamMutationOptions(options), queryClient);
    }

/**
 * @summary Exam Room
 */
export const examRoom = (
    id: string,
 signal?: AbortSignal
) => {


      return request<ExamRoom>(
      {url: `/api/v1/exams/${id}`, method: 'GET', signal
    },
      );
    }




export const getExamRoomQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/exams/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof examRoom>>, ErrorResponse>;
    }


export const getExamRoomQueryOptions = <TData = Awaited<ReturnType<typeof examRoom>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExamRoomQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof examRoom>>> = ({ signal }) => examRoom(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> }
}

export type ExamRoomQueryResult = NonNullable<Awaited<ReturnType<typeof examRoom>>>
export type ExamRoomQueryError = ErrorResponse


/** @summary Exam Room */
export function useExamRoom<TData = Awaited<ReturnType<typeof examRoom>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof examRoom>>,
          TError,
          Awaited<ReturnType<typeof examRoom>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> }
/** @summary Exam Room */
export function useExamRoom<TData = Awaited<ReturnType<typeof examRoom>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof examRoom>>,
          TError,
          Awaited<ReturnType<typeof examRoom>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> }
/** @summary Exam Room */
export function useExamRoom<TData = Awaited<ReturnType<typeof examRoom>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> }
/** @summary Exam Room */
export function useExamRoom<TData = Awaited<ReturnType<typeof examRoom>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examRoom>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> } {

  const queryOptions = getExamRoomQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examRoom>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Save Exam
 */
export const saveExam = (
    id: string,
    examDraft: ExamDraft,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/exams/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: examDraft, signal
    },
      );
    }




export const getSaveExamMutationKey = () => ['saveExam'] as const;

export const getSaveExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveExam>>, TError,SaveExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof saveExam>>, TError,SaveExamMutationVariables, TContext> => {

const mutationKey = getSaveExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof saveExam>>, SaveExamMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  saveExam(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SaveExamMutationResult = NonNullable<Awaited<ReturnType<typeof saveExam>>>
    export type SaveExamMutationBody = ExamDraft
    export type SaveExamMutationError = ErrorResponse
    export type SaveExamMutationVariables = {id: string;data: ExamDraft}

    /** @summary Save Exam */
export const useSaveExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof saveExam>>, TError,SaveExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof saveExam>>,
        TError,
        SaveExamMutationVariables,
        TContext
      > => {
      return useMutation(getSaveExamMutationOptions(options), queryClient);
    }

/**
 * @summary Submit Exam
 */
export const submitExam = (
    id: string,
    examDraft: ExamDraft,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/exams/${id}/submit`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: examDraft, signal
    },
      );
    }




export const getSubmitExamMutationKey = () => ['submitExam'] as const;

export const getSubmitExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitExam>>, TError,SubmitExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof submitExam>>, TError,SubmitExamMutationVariables, TContext> => {

const mutationKey = getSubmitExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof submitExam>>, SubmitExamMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  submitExam(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SubmitExamMutationResult = NonNullable<Awaited<ReturnType<typeof submitExam>>>
    export type SubmitExamMutationBody = ExamDraft
    export type SubmitExamMutationError = ErrorResponse
    export type SubmitExamMutationVariables = {id: string;data: ExamDraft}

    /** @summary Submit Exam */
export const useSubmitExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitExam>>, TError,SubmitExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof submitExam>>,
        TError,
        SubmitExamMutationVariables,
        TContext
      > => {
      return useMutation(getSubmitExamMutationOptions(options), queryClient);
    }

/**
 * @summary Exam Results
 */
export const examResults = (
    id: string,
 signal?: AbortSignal
) => {


      return request<ExamBoard>(
      {url: `/api/v1/results/${id}`, method: 'GET', signal
    },
      );
    }




export const getExamResultsQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/results/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof examResults>>, ErrorResponse>;
    }


export const getExamResultsQueryOptions = <TData = Awaited<ReturnType<typeof examResults>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExamResultsQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof examResults>>> = ({ signal }) => examResults(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> }
}

export type ExamResultsQueryResult = NonNullable<Awaited<ReturnType<typeof examResults>>>
export type ExamResultsQueryError = ErrorResponse


/** @summary Exam Results */
export function useExamResults<TData = Awaited<ReturnType<typeof examResults>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof examResults>>,
          TError,
          Awaited<ReturnType<typeof examResults>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> }
/** @summary Exam Results */
export function useExamResults<TData = Awaited<ReturnType<typeof examResults>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof examResults>>,
          TError,
          Awaited<ReturnType<typeof examResults>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> }
/** @summary Exam Results */
export function useExamResults<TData = Awaited<ReturnType<typeof examResults>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> }
/** @summary Exam Results */
export function useExamResults<TData = Awaited<ReturnType<typeof examResults>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examResults>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> } {

  const queryOptions = getExamResultsQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examResults>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Appeal Exam
 */
export const appealExam = (
    id: string,
    submissionAppeal: SubmissionAppeal,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/results/${id}/appeals`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: submissionAppeal, signal
    },
      );
    }




export const getAppealExamMutationKey = () => ['appealExam'] as const;

export const getAppealExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof appealExam>>, TError,AppealExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof appealExam>>, TError,AppealExamMutationVariables, TContext> => {

const mutationKey = getAppealExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof appealExam>>, AppealExamMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  appealExam(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AppealExamMutationResult = NonNullable<Awaited<ReturnType<typeof appealExam>>>
    export type AppealExamMutationBody = SubmissionAppeal
    export type AppealExamMutationError = ErrorResponse
    export type AppealExamMutationVariables = {id: string;data: SubmissionAppeal}

    /** @summary Appeal Exam */
export const useAppealExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof appealExam>>, TError,AppealExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof appealExam>>,
        TError,
        AppealExamMutationVariables,
        TContext
      > => {
      return useMutation(getAppealExamMutationOptions(options), queryClient);
    }

/**
 * @summary Exam Papers
 */
export const examPapers = (
    id: string,
 signal?: AbortSignal
) => {


      return request<ExamBoard>(
      {url: `/api/v1/manage/contests/${id}/grade`, method: 'GET', signal
    },
      );
    }




export const getExamPapersQueryKey = (id: string,) => {
    const queryKey = [
    `/api/v1/manage/contests/${id}/grade`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof examPapers>>, ErrorResponse>;
    }


export const getExamPapersQueryOptions = <TData = Awaited<ReturnType<typeof examPapers>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExamPapersQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof examPapers>>> = ({ signal }) => examPapers(id, signal);





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> }
}

export type ExamPapersQueryResult = NonNullable<Awaited<ReturnType<typeof examPapers>>>
export type ExamPapersQueryError = ErrorResponse


/** @summary Exam Papers */
export function useExamPapers<TData = Awaited<ReturnType<typeof examPapers>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof examPapers>>,
          TError,
          Awaited<ReturnType<typeof examPapers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> }
/** @summary Exam Papers */
export function useExamPapers<TData = Awaited<ReturnType<typeof examPapers>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof examPapers>>,
          TError,
          Awaited<ReturnType<typeof examPapers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> }
/** @summary Exam Papers */
export function useExamPapers<TData = Awaited<ReturnType<typeof examPapers>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> }
/** @summary Exam Papers */
export function useExamPapers<TData = Awaited<ReturnType<typeof examPapers>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof examPapers>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> } {

  const queryOptions = getExamPapersQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof examPapers>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Grade Exam
 */
export const gradeExam = (
    id: string,
    examGrade: ExamGrade,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/manage/contests/${id}/grade`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: examGrade, signal
    },
      );
    }




export const getGradeExamMutationKey = () => ['gradeExam'] as const;

export const getGradeExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof gradeExam>>, TError,GradeExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof gradeExam>>, TError,GradeExamMutationVariables, TContext> => {

const mutationKey = getGradeExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof gradeExam>>, GradeExamMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  gradeExam(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type GradeExamMutationResult = NonNullable<Awaited<ReturnType<typeof gradeExam>>>
    export type GradeExamMutationBody = ExamGrade
    export type GradeExamMutationError = ErrorResponse
    export type GradeExamMutationVariables = {id: string;data: ExamGrade}

    /** @summary Grade Exam */
export const useGradeExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof gradeExam>>, TError,GradeExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof gradeExam>>,
        TError,
        GradeExamMutationVariables,
        TContext
      > => {
      return useMutation(getGradeExamMutationOptions(options), queryClient);
    }

/**
 * @summary Publish Exam
 */
export const publishExam = (
    id: string,
    examPublication: ExamPublication,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/manage/contests/${id}/publish`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: examPublication, signal
    },
      );
    }




export const getPublishExamMutationKey = () => ['publishExam'] as const;

export const getPublishExamMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof publishExam>>, TError,PublishExamMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof publishExam>>, TError,PublishExamMutationVariables, TContext> => {

const mutationKey = getPublishExamMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof publishExam>>, PublishExamMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  publishExam(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PublishExamMutationResult = NonNullable<Awaited<ReturnType<typeof publishExam>>>
    export type PublishExamMutationBody = ExamPublication
    export type PublishExamMutationError = ErrorResponse
    export type PublishExamMutationVariables = {id: string;data: ExamPublication}

    /** @summary Publish Exam */
export const usePublishExam = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof publishExam>>, TError,PublishExamMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof publishExam>>,
        TError,
        PublishExamMutationVariables,
        TContext
      > => {
      return useMutation(getPublishExamMutationOptions(options), queryClient);
    }

/**
 * @summary List Exam Appeals
 */
export const listExamAppeals = (

 signal?: AbortSignal
) => {


      return request<ExamAppeals>(
      {url: `/api/v1/manage/appeals`, method: 'GET', signal
    },
      );
    }




export const getListExamAppealsQueryKey = () => {
    const queryKey = [
    `/api/v1/manage/appeals`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listExamAppeals>>, ErrorResponse>;
    }


export const getListExamAppealsQueryOptions = <TData = Awaited<ReturnType<typeof listExamAppeals>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListExamAppealsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listExamAppeals>>> = ({ signal }) => listExamAppeals(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> }
}

export type ListExamAppealsQueryResult = NonNullable<Awaited<ReturnType<typeof listExamAppeals>>>
export type ListExamAppealsQueryError = ErrorResponse


/** @summary List Exam Appeals */
export function useListExamAppeals<TData = Awaited<ReturnType<typeof listExamAppeals>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listExamAppeals>>,
          TError,
          Awaited<ReturnType<typeof listExamAppeals>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> }
/** @summary List Exam Appeals */
export function useListExamAppeals<TData = Awaited<ReturnType<typeof listExamAppeals>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listExamAppeals>>,
          TError,
          Awaited<ReturnType<typeof listExamAppeals>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> }
/** @summary List Exam Appeals */
export function useListExamAppeals<TData = Awaited<ReturnType<typeof listExamAppeals>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> }
/** @summary List Exam Appeals */
export function useListExamAppeals<TData = Awaited<ReturnType<typeof listExamAppeals>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listExamAppeals>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> } {

  const queryOptions = getListExamAppealsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listExamAppeals>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * @summary Resolve Exam Appeal
 */
export const resolveExamAppeal = (
    id: string,
    examResponse: ExamResponse,
 signal?: AbortSignal
) => {


      return request<LearningReceipt>(
      {url: `/api/v1/manage/appeals/${id}`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: examResponse, signal
    },
      );
    }




export const getResolveExamAppealMutationKey = () => ['resolveExamAppeal'] as const;

export const getResolveExamAppealMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveExamAppeal>>, TError,ResolveExamAppealMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof resolveExamAppeal>>, TError,ResolveExamAppealMutationVariables, TContext> => {

const mutationKey = getResolveExamAppealMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof resolveExamAppeal>>, ResolveExamAppealMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  resolveExamAppeal(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ResolveExamAppealMutationResult = NonNullable<Awaited<ReturnType<typeof resolveExamAppeal>>>
    export type ResolveExamAppealMutationBody = ExamResponse
    export type ResolveExamAppealMutationError = ErrorResponse
    export type ResolveExamAppealMutationVariables = {id: string;data: ExamResponse}

    /** @summary Resolve Exam Appeal */
export const useResolveExamAppeal = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveExamAppeal>>, TError,ResolveExamAppealMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof resolveExamAppeal>>,
        TError,
        ResolveExamAppealMutationVariables,
        TContext
      > => {
      return useMutation(getResolveExamAppealMutationOptions(options), queryClient);
    }

/**
 * Returns the current user's latest request. Administrators see the queue of pending requests instead.
 * @summary List Lecturer Requests
 */
export const listLecturerRequests = (

 signal?: AbortSignal
) => {


      return request<LecturerRequest[]>(
      {url: `/api/v1/lecturer-requests`, method: 'GET', signal
    },
      );
    }




export const getListLecturerRequestsQueryKey = () => {
    const queryKey = [
    `/api/v1/lecturer-requests`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof listLecturerRequests>>, ErrorResponse>;
    }


export const getListLecturerRequestsQueryOptions = <TData = Awaited<ReturnType<typeof listLecturerRequests>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListLecturerRequestsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listLecturerRequests>>> = ({ signal }) => listLecturerRequests(signal);





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> }
}

export type ListLecturerRequestsQueryResult = NonNullable<Awaited<ReturnType<typeof listLecturerRequests>>>
export type ListLecturerRequestsQueryError = ErrorResponse


/**
 * Returns the current user's latest request. Administrators see the queue of pending requests instead.
 * @summary List Lecturer Requests
 */
export function useListLecturerRequests<TData = Awaited<ReturnType<typeof listLecturerRequests>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listLecturerRequests>>,
          TError,
          Awaited<ReturnType<typeof listLecturerRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> }
/**
 * Returns the current user's latest request. Administrators see the queue of pending requests instead.
 * @summary List Lecturer Requests
 */
export function useListLecturerRequests<TData = Awaited<ReturnType<typeof listLecturerRequests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listLecturerRequests>>,
          TError,
          Awaited<ReturnType<typeof listLecturerRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> }
/**
 * Returns the current user's latest request. Administrators see the queue of pending requests instead.
 * @summary List Lecturer Requests
 */
export function useListLecturerRequests<TData = Awaited<ReturnType<typeof listLecturerRequests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> }
/**
 * Returns the current user's latest request. Administrators see the queue of pending requests instead.
 * @summary List Lecturer Requests
 */
export function useListLecturerRequests<TData = Awaited<ReturnType<typeof listLecturerRequests>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listLecturerRequests>>, TError, TData>>, }
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> } {

  const queryOptions = getListLecturerRequestsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof listLecturerRequests>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







/**
 * Students can submit one pending request. This operation does not change roles or verified details.
 * @summary Request Lecturer Access
 */
export const requestLecturerAccess = (
    lecturerApplication: LecturerApplication,
 signal?: AbortSignal
) => {


      return request<void>(
      {url: `/api/v1/lecturer-requests`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: lecturerApplication, signal
    },
      );
    }




export const getRequestLecturerAccessMutationKey = () => ['requestLecturerAccess'] as const;

export const getRequestLecturerAccessMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestLecturerAccess>>, TError,RequestLecturerAccessMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof requestLecturerAccess>>, TError,RequestLecturerAccessMutationVariables, TContext> => {

const mutationKey = getRequestLecturerAccessMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof requestLecturerAccess>>, RequestLecturerAccessMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  requestLecturerAccess(data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RequestLecturerAccessMutationResult = NonNullable<Awaited<ReturnType<typeof requestLecturerAccess>>>
    export type RequestLecturerAccessMutationBody = LecturerApplication
    export type RequestLecturerAccessMutationError = ErrorResponse
    export type RequestLecturerAccessMutationVariables = {data: LecturerApplication}

    /**
 * Students can submit one pending request. This operation does not change roles or verified details.
 * @summary Request Lecturer Access
 */
export const useRequestLecturerAccess = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestLecturerAccess>>, TError,RequestLecturerAccessMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof requestLecturerAccess>>,
        TError,
        RequestLecturerAccessMutationVariables,
        TContext
      > => {
      return useMutation(getRequestLecturerAccessMutationOptions(options), queryClient);
    }

/**
 * Admin only. Approval assigns lecturer access and the verified school, audits the change and revokes existing sessions atomically.
 * @summary Review Lecturer Request
 */
export const reviewLecturerRequest = (
    id: string,
    lecturerDecision: LecturerDecision,
 signal?: AbortSignal
) => {


      return request<void>(
      {url: `/api/v1/lecturer-requests/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: lecturerDecision, signal
    },
      );
    }




export const getReviewLecturerRequestMutationKey = () => ['reviewLecturerRequest'] as const;

export const getReviewLecturerRequestMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewLecturerRequest>>, TError,ReviewLecturerRequestMutationVariables, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewLecturerRequest>>, TError,ReviewLecturerRequestMutationVariables, TContext> => {

const mutationKey = getReviewLecturerRequestMutationKey();
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewLecturerRequest>>, ReviewLecturerRequestMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  reviewLecturerRequest(id,data,)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReviewLecturerRequestMutationResult = NonNullable<Awaited<ReturnType<typeof reviewLecturerRequest>>>
    export type ReviewLecturerRequestMutationBody = LecturerDecision
    export type ReviewLecturerRequestMutationError = ErrorResponse
    export type ReviewLecturerRequestMutationVariables = {id: string;data: LecturerDecision}

    /**
 * Admin only. Approval assigns lecturer access and the verified school, audits the change and revokes existing sessions atomically.
 * @summary Review Lecturer Request
 */
export const useReviewLecturerRequest = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewLecturerRequest>>, TError,ReviewLecturerRequestMutationVariables, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewLecturerRequest>>,
        TError,
        ReviewLecturerRequestMutationVariables,
        TContext
      > => {
      return useMutation(getReviewLecturerRequestMutationOptions(options), queryClient);
    }
