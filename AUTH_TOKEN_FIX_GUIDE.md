# Authentication Token Fix Guide

## Issue: "token_not_valid" Error on 401 Response

The error you're seeing:

```
ERROR  [ApiClient Error] {"data": {"code": "token_not_valid", "detail": "Given token not valid for any token type", "messages": [[Object]]}, "method": "get", "status": 401, "url": "wishlists/me/"}
```

This indicates that the API token being sent is either **expired**, **malformed**, or **not stored properly**.

## Root Causes Fixed

### 1. **Missing Token Initialization** ✅

- **Before**: Tokens were stored in AsyncStorage but never loaded when the app started
- **After**: Added `initializeAuth` thunk that loads tokens from AsyncStorage on app startup

### 2. **Token Endpoint Issue** ✅

- **Before**: `/refresh/` endpoint was being called with incorrect path (had trailing slash in some places)
- **After**: Fixed to use correct path `refresh/` without leading slash (base URL already includes it)

### 3. **Token Refresh Logic** ✅

- **Before**: No proper error logging or token cleanup on refresh failure
- **After**: Added detailed logging and proper cleanup when tokens expire

### 4. **Two Auth Systems Not Syncing** ⚠️

- **Issue**: You have `auth-context.tsx` (local storage) AND `authSlice.ts` (Redux) managing auth separately
- **Recommendation**: Use Redux `authSlice` as the single source of truth (it already handles API tokens correctly)

## Changes Made

### 1. `/services/api/client.ts`

- ✅ Fixed token refresh endpoint from `${API_BASE_URL}/refresh/` to `${API_BASE_URL}refresh/`
- ✅ Added better error logging for token refresh failures
- ✅ Added token length logging to verify token is being sent

### 2. `/store/slices/authSlice.ts`

- ✅ Added `initializeAuth` thunk to load tokens from AsyncStorage on startup
- ✅ Added handlers for `initializeAuth` in extraReducers

### 3. `/providers/store-provider.tsx`

- ✅ Added `useEffect` to call `initializeAuth` when StoreProvider mounts

### 4. `/store/slices/wishlistSlice.ts`

- ✅ Added better logging for wishlist fetch attempts and failures

## How to Debug Further

### Check Token Storage

1. Open your app's debugger console
2. Look for logs like:
   ```
   [AuthSlice] Initializing auth from storage {
     hasAccessToken: true,
     hasRefreshToken: true,
     hasUserData: true
   }
   ```

### Check Token Being Sent

Look for logs like:

```
[ApiClient] Attached access token to request wishlists/me/ (token length: 256)
```

### Check Token Refresh

Look for successful refresh:

```
[ApiClient] Token refreshed successfully
```

Or failures:

```
[ApiClient] Token refresh failed: Error message
```

## If Token is Still Invalid

### Option 1: Force Re-login

Force users to log out and log back in:

```typescript
// In auth context or component
dispatch(logout());
// Redirect to login
```

### Option 2: Check Backend Token Expiration

1. Ask backend team about token TTL (Time To Live)
2. Verify `/refresh/` endpoint is working correctly
3. Check if token format matches expected format (should be JWT)

### Option 3: Validate Token Format

The token should:

- Be a JWT (start with 3 parts separated by dots: `header.payload.signature`)
- Be sent as: `Authorization: Bearer <token>`
- Have a valid signature

## Testing the Fix

### 1. Fresh App Start

- Clear all AsyncStorage
- Log in with valid credentials
- Navigate to wishlist page
- Should see: `[AuthSlice] Initializing auth from storage { hasAccessToken: true, ... }`

### 2. App Restart

- Log in and navigate
- Close and restart app
- Should automatically load tokens and not require login

### 3. Token Expiration

- Wait for token to expire (if TTL is short)
- App should automatically refresh using refresh token
- Should see: `[ApiClient] Token refreshed successfully`

## Next Steps

1. **Test the fix** with the debugging logs above
2. **Check AsyncStorage** - does the token exist after login?
3. **Verify backend** - is the token creation working?
4. **Consider consolidating auth** - migrate `auth-context.tsx` to use Redux thunk instead of local storage

## Files Modified

1. `services/api/client.ts` - Token refresh endpoint fix + logging
2. `store/slices/authSlice.ts` - Added `initializeAuth` thunk
3. `providers/store-provider.tsx` - Call `initializeAuth` on startup
4. `store/slices/wishlistSlice.ts` - Added logging for debugging
