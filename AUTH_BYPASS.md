# Authentication Bypass for Development

## Quick Setup

To bypass authentication for development and testing, create a `.env.local` file in the root directory with:

```bash
NEXT_PUBLIC_BYPASS_AUTH=true
```

## What This Does

When `NEXT_PUBLIC_BYPASS_AUTH=true` is set:

- ✅ **No login required** - App loads directly to dashboard
- ✅ **Mock user created** - Admin user with full permissions
- ✅ **API routes work** - All endpoints accessible without auth
- ✅ **All features available** - Full dashboard functionality

## Mock User Details

- **Email**: demo@example.com
- **Role**: admin
- **Name**: Demo User
- **Organization**: CERT-Army

## To Re-enable Authentication

Simply remove or set to false:
```bash
NEXT_PUBLIC_BYPASS_AUTH=false
```

## Files Modified

- `src/components/providers/AuthProvider.tsx` - Client-side auth bypass
- `src/app/page.tsx` - Skip login redirect
- `src/lib/auth.ts` - Server-side auth bypass

## Security Note

⚠️ **Never deploy with `NEXT_PUBLIC_BYPASS_AUTH=true` to production!**

This is for development and testing only.
