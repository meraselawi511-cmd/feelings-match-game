import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { HealthStatus, ParentAccess, ParentChallengeInput, ParentChatInput, ParentChatReply } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getUnlockParentUrl: () => string;
/**
 * @summary Answer the parent math challenge
 */
export declare const unlockParent: (parentChallengeInput: ParentChallengeInput, options?: Parameters<typeof customFetch>[1]) => Promise<ParentAccess>;
export declare const getUnlockParentMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof unlockParent>>, TError, {
        data: BodyType<ParentChallengeInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof unlockParent>>, TError, {
    data: BodyType<ParentChallengeInput>;
}, TContext>;
export type UnlockParentMutationResult = NonNullable<Awaited<ReturnType<typeof unlockParent>>>;
export type UnlockParentMutationBody = BodyType<ParentChallengeInput>;
export type UnlockParentMutationError = ErrorType<void>;
/**
* @summary Answer the parent math challenge
*/
export declare const useUnlockParent: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof unlockParent>>, TError, {
        data: BodyType<ParentChallengeInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof unlockParent>>, TError, {
    data: BodyType<ParentChallengeInput>;
}, TContext>;
export declare const getSendParentChatUrl: () => string;
/**
 * @summary Ask the parent assistant for general SEL guidance
 */
export declare const sendParentChat: (parentChatInput: ParentChatInput, options?: Parameters<typeof customFetch>[1]) => Promise<ParentChatReply>;
export declare const getSendParentChatMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendParentChat>>, TError, {
        data: BodyType<ParentChatInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof sendParentChat>>, TError, {
    data: BodyType<ParentChatInput>;
}, TContext>;
export type SendParentChatMutationResult = NonNullable<Awaited<ReturnType<typeof sendParentChat>>>;
export type SendParentChatMutationBody = BodyType<ParentChatInput>;
export type SendParentChatMutationError = ErrorType<void>;
/**
* @summary Ask the parent assistant for general SEL guidance
*/
export declare const useSendParentChat: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendParentChat>>, TError, {
        data: BodyType<ParentChatInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof sendParentChat>>, TError, {
    data: BodyType<ParentChatInput>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map