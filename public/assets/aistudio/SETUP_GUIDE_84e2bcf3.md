# পটুয়াখালী জেলা পুলিশ — দুমকি উপজেলা পুলিশ সদস্য তথ্য ও ব্যবস্থাপনা সিস্টেম
## Google Sheet ও Google Apps Script সেটআপ নির্দেশিকা

### ১. নতুন Google Sheet তৈরি
1. Google Drive-এ গিয়ে একটি নতুন **Google Sheet** তৈরি করুন।
2. ফাইলের নাম দিন: **`Dumki Police Member Database`**।

### ২. Apps Script প্রজেক্ট যুক্ত করা
1. Google Sheet থেকে **Extensions → Apps Script** খুলুন।
2. ডিফল্ট `Code.gs`-এর ভেতরের সব লেখা মুছে এই ফোল্ডারের **`Code.gs`** পেস্ট করুন।
3. **+ (Add a file) → Script** থেকে নিচের `.gs` ফাইলগুলো যুক্ত করুন:
   - `auth_security` (`auth_security.gs`)
   - `member_service` (`member_service.gs`)
   - `approval_service` (`approval_service.gs`)
   - `unit_address_service` (`unit_address_service.gs`)
   - `media_service` (`media_service.gs`)
   - `reports_export` (`reports_export.gs`)
   - `community_service` (`community_service.gs`)
   - `audit_service` (`audit_service.gs`)
4. **+ (Add a file) → HTML** থেকে নিচের `.html` ফাইলগুলো যুক্ত করুন (নাম থেকে `.html` বাদ দিয়ে, যেমন `index`, `style`, `script`):
   - `index`
   - `style`
   - `premiumMotion`
   - `adminPopup`
   - `moreMenu`
   - `newsTicker`
   - `welcomePopup`
   - `birthdayList`
   - `messageCenter`
   - `downloadManager`
   - `script`

### ৩. প্রথমবার ডাটাবেজ রান (১ ক্লিক)
1. Apps Script এডিটরের ওপরের ফাংশন তালিকা থেকে **`setupDatabase`** নির্বাচন করে **Run** চাপুন।
2. Google অনুমতি (Permissions) চাইলে Allow করুন।
3. এর ফলে স্বয়ংক্রিয়ভাবে `Members`, `Pending_Registrations`, `Change_Requests`, `User_Access`, `Units_Master`, `Address_Master`, `Posting_History`, `Activity_Log`, `Edit_History`, `News`, `Messages`, `Polls`, `Votes` শিট এবং প্রাইভেট `DumkiPolice_Photos` ও `DumkiPolice_Signatures` Drive ফোল্ডার তৈরি হবে।

### ৪. ওয়েব অ্যাপ হিসেবে Deploy করা
1. ডান কোণায় **Deploy → New deployment → Web app** নির্বাচন করুন।
2. **Execute as:** `Me` এবং **Who has access:** `Anyone` দিয়ে Deploy করুন।
3. পাওয়া Web App URL-টি ওপেন করলেই প্রথমবার **সুপার এডমিন অ্যাকাউন্ট সেটআপ** ফরম দেখাবে—সেখানে আপনার নিজস্ব BP নম্বর ও শক্তিশালী পাসওয়ার্ড দিয়ে প্রথম সুপার এডমিন তৈরি করুন।

### ৫. Excel থেকে Main Unit ও Unit তালিকা ইমপোর্ট
সুপার এডমিন হিসেবে লগইন করে **অন্যান্য → Unit Management** প্যানেল থেকে Excel-এর দুই কলাম (`Main Unit` ও `Unit`) কপি করে সরাসরি **Bulk Import** বক্সে পেস্ট করলেই ডুপ্লিকেট ছাড়া সব ইউনিট `Units_Master`-এ যুক্ত হয়ে যাবে।
