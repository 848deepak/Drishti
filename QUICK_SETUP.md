# 🚀 Quick Setup Guide

## Step 1: Database Setup

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard
2. **Navigate to your project**: `yryunmuisripekpfazin`
3. **Go to SQL Editor** (left sidebar)
4. **Copy and paste the entire schema** from `supabase/schema.sql`
5. **Click "Run"** to execute the SQL

## Step 2: Storage Setup

1. **Go to Storage** in your Supabase dashboard
2. **Create a new bucket** called `incident-files`
3. **Set the bucket to public** (for file uploads)
4. **Configure RLS policies** (the schema includes these)

## Step 3: Test the Application

Your development server is already running at: **http://localhost:3000**

### Test the Application:

1. **Open** http://localhost:3000
2. **Create an account** using the sign-up form
3. **Check your email** for the confirmation link
4. **Sign in** and explore the dashboard

## Step 4: Test Features

### Submit a Test Incident:
1. Click **"Submit Incident"**
2. Select **"Suspicious Text/Message"**
3. Enter test text: `URGENT: Click here to verify your account: http://suspicious-site.com`
4. Click **"Submit for Analysis"**

### View Dashboard:
1. Check the **Dashboard** for statistics
2. View **Incidents** to see submitted items
3. Check **Alerts** for any generated notifications

## 🎯 What You Can Test Right Now

### ✅ Working Features:
- User registration and authentication
- Incident submission (text, URL, file)
- Basic AI analysis (without external APIs)
- Dashboard with statistics
- Role-based access control
- Real-time updates

### 🔧 Optional Enhancements:
- Add Hugging Face API key for better text analysis
- Add VirusTotal API key for URL/file analysis
- Configure monitoring with Prometheus/Grafana

## 🐛 Troubleshooting

### If you see "supabaseUrl is required":
- Make sure `.env.local` file exists
- Restart the development server: `npm run dev`

### If authentication doesn't work:
- Check that the database schema was created successfully
- Verify the Supabase URL and keys in `.env.local`

### If file uploads don't work:
- Make sure the `incident-files` bucket exists in Supabase Storage
- Check that the bucket is set to public

## 🎉 Success!

Once you can:
- ✅ Sign up and sign in
- ✅ Submit incidents
- ✅ View the dashboard
- ✅ See incident analysis results

Your Cyber Threat Detection Platform is ready for use!

## 📞 Next Steps

1. **Add API keys** for enhanced AI analysis
2. **Deploy to Vercel** for production use
3. **Configure monitoring** for system health
4. **Train your team** on the platform features

---

**Your platform is now live at: http://localhost:3000** 🚀
