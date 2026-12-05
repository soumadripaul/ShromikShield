/* eslint-disable react-refresh/only-export-components */
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'

export type Language = 'bn' | 'en'

type TranslationEntry = { en: string; bn: string }

const entries: TranslationEntry[] = [
  { en: 'Skip to main content', bn: 'মূল কনটেন্টে যান' },
  { en: 'Login', bn: 'লগইন' },
  { en: 'Sign up', bn: 'নিবন্ধন' },
  { en: 'Logout', bn: 'লগআউট' },
  { en: 'Logout & switch user', bn: 'লগআউট করে ব্যবহারকারী বদলান' },
  { en: 'Settings', bn: 'সেটিংস' },
  { en: 'Workspace', bn: 'কর্মপরিসর' },
  { en: 'Navigation', bn: 'নেভিগেশন' },
  { en: 'Officer dashboard', bn: 'সেফটি অফিসার ড্যাশবোর্ড' },
  { en: 'Hazard map', bn: 'ঝুঁকি মানচিত্র' },
  { en: 'Case management', bn: 'কেস ব্যবস্থাপনা' },
  { en: 'Admin console', bn: 'অ্যাডমিন কনসোল' },
  { en: 'SafeVoice report', bn: 'SafeVoice রিপোর্ট' },
  { en: 'Track report', bn: 'রিপোর্ট ট্র্যাক করুন' },
  { en: 'Worker', bn: 'শ্রমিক' },
  { en: 'Safety Officer', bn: 'সেফটি অফিসার' },
  { en: 'Admin', bn: 'অ্যাডমিন' },
  { en: 'Restricted access', bn: 'সীমিত প্রবেশাধিকার' },
  { en: 'This role cannot open this area', bn: 'এই ভূমিকা থেকে এই অংশ খোলা যাবে না' },
  { en: "Your current account role does not have permission to view another role's dashboard.", bn: 'আপনার বর্তমান ভূমিকা দিয়ে অন্য ভূমিকার ড্যাশবোর্ড দেখা অনুমোদিত নয়।' },
  { en: 'Access restricted', bn: 'প্রবেশ সীমিত' },
  { en: 'Return to your assigned dashboard or log out to sign in with an authorized role.', bn: 'নিজের ড্যাশবোর্ডে ফিরুন অথবা অনুমোদিত ভূমিকা দিয়ে লগইন করুন।' },
  { en: 'Go to my dashboard', bn: 'আমার ড্যাশবোর্ডে যান' },
  { en: 'Sign in with another account', bn: 'অন্য অ্যাকাউন্ট দিয়ে লগইন করুন' },
  { en: 'Close sidebar', bn: 'সাইডবার বন্ধ করুন' },
  { en: 'Expand sidebar', bn: 'সাইডবার খুলুন' },
  { en: 'Public navigation', bn: 'পাবলিক নেভিগেশন' },
  { en: 'Workspace quick navigation', bn: 'কর্মপরিসরের দ্রুত নেভিগেশন' },
  { en: 'Sidebar navigation', bn: 'সাইডবার নেভিগেশন' },
  { en: 'Page not found', bn: 'পৃষ্ঠা পাওয়া যায়নি' },
  { en: 'Not found', bn: 'পাওয়া যায়নি' },
  { en: 'The page you requested could not be found.', bn: 'আপনার অনুরোধ করা পৃষ্ঠাটি পাওয়া যায়নি।' },
  { en: 'Return to home', bn: 'হোমে ফিরুন' },

  { en: 'Bangladesh RMG Workplace Safety Platform', bn: 'বাংলাদেশের RMG কর্মক্ষেত্র নিরাপত্তা প্ল্যাটফর্ম' },
  { en: 'Every voice. Every hazard. Every life.', bn: 'প্রতিটি কণ্ঠ। প্রতিটি ঝুঁকি। প্রতিটি জীবন।' },
  { en: 'ShromikShield turns frontline worker reports into traceable, connected, and human-verified workplace safety actions across factory floors.', bn: 'ShromikShield শ্রমিকদের রিপোর্টকে কারখানাজুড়ে অনুসরণযোগ্য, সংযুক্ত এবং মানুষের যাচাই করা নিরাপত্তা কার্যক্রমে রূপ দেয়।' },
  { en: 'Operations Snapshot', bn: 'অপারেশনস সারসংক্ষেপ' },
  { en: 'Reports · 1–4 Dec 2026', bn: 'রিপোর্ট · ১–৪ ডিসেম্বর ২০২৬' },
  { en: 'Unresolved', bn: 'অসমাধিত' },
  { en: 'Overdue actions', bn: 'বিলম্বিত কার্যক্রম' },
  { en: 'Machinery guard review', bn: 'মেশিন গার্ড পর্যালোচনা' },
  { en: 'Related report candidates', bn: 'সম্পর্কিত রিপোর্ট প্রার্থী' },
  { en: 'Closure verification', bn: 'সমাধান যাচাই' },
  { en: 'High', bn: 'উচ্চ' },
  { en: 'Pending', bn: 'অপেক্ষমাণ' },
  { en: 'Bangla-first voice or text reporting with protected-reporting guidance and original evidence preservation.', bn: 'বাংলা-প্রথম ভয়েস বা টেক্সট রিপোর্টিং, সুরক্ষিত রিপোর্টিং নির্দেশনা এবং মূল প্রমাণ সংরক্ষণ।' },
  { en: 'Review explainable report relationships with supporting evidence, contradictions, and officer confirmation.', bn: 'সহায়ক প্রমাণ, বিরোধী তথ্য এবং অফিসারের নিশ্চিতকরণসহ রিপোর্টের সম্পর্ক পর্যালোচনা করুন।' },
  { en: 'Explainable review-priority scoring, missing exposure indicators, and manual officer overrides.', bn: 'ব্যাখ্যাযোগ্য অগ্রাধিকার, অনুপস্থিত exposure তথ্য এবং অফিসারের manual override।' },
  { en: 'Compare incoming reports with active or resolved cases to detect potential recurring hazards early.', bn: 'সম্ভাব্য পুনরাবৃত্ত ঝুঁকি শনাক্ত করতে নতুন রিপোর্টকে সক্রিয় বা সমাধানকৃত কেসের সঙ্গে তুলনা করুন।' },
  { en: 'Track reported hazard counts and priorities by floor or department without assuming blank areas are safe.', bn: 'ফাঁকা এলাকা নিরাপদ ধরে না নিয়ে তলা বা বিভাগভিত্তিক রিপোর্ট ও অগ্রাধিকার দেখুন।' },
  { en: 'Enforce evidence-based closure verification by keeping action completion separate from authorized sign-off.', bn: 'কাজ সম্পন্ন হওয়া এবং অনুমোদিত যাচাই আলাদা রেখে প্রমাণভিত্তিক সমাধান নিশ্চিত করুন।' },
  { en: 'Executive Analytics', bn: 'ব্যবস্থাপনা বিশ্লেষণ' },
  { en: 'Monitor clearly scoped facility metrics and officer task assignments without exposing worker identities.', bn: 'শ্রমিকের পরিচয় প্রকাশ না করে কারখানার সূচক ও অফিসারের দায়িত্ব পর্যবেক্ষণ করুন।' },
  { en: 'Social-impact alignment', bn: 'সামাজিক প্রভাবের সামঞ্জস্য' },
  { en: 'Alignment context only. No SDG score, causal claim or impact indicator is presented.', bn: 'এটি শুধু সামঞ্জস্যের প্রেক্ষাপট; কোনো SDG স্কোর, কারণগত দাবি বা প্রভাব সূচক নয়।' },
  { en: 'Problem', bn: 'সমস্যা' },
  { en: 'Solution', bn: 'সমাধান' },
  { en: 'Human impact', bn: 'মানবিক প্রভাব' },
  { en: 'Hazard reports can be fragmented across paper forms, shifts, and departments.', bn: 'কাগজের ফর্ম, শিফট ও বিভাগের মধ্যে ঝুঁকির রিপোর্ট বিচ্ছিন্ন হয়ে যেতে পারে।' },
  { en: 'Preserve original worker reports, surface reviewable insights, and maintain a traceable investigation.', bn: 'মূল শ্রমিক রিপোর্ট সংরক্ষণ, পর্যালোচনাযোগ্য insight এবং অনুসরণযোগ্য তদন্ত বজায় রাখুন।' },
  { en: 'Make unresolved hazards faster to investigate and verified closure easier to document.', bn: 'অসমাধিত ঝুঁকি দ্রুত তদন্ত এবং যাচাইকৃত সমাধান সহজে নথিবদ্ধ করুন।' },

  { en: 'Authentication mode', bn: 'প্রবেশের ধরন' },
  { en: 'Sign in', bn: 'লগইন' },
  { en: 'Create account', bn: 'অ্যাকাউন্ট তৈরি করুন' },
  { en: 'ShromikShield Workspace', bn: 'ShromikShield কর্মপরিসর' },
  { en: 'Access the SafeVoice reporting portal, Safety Officer operations, or Admin console.', bn: 'SafeVoice রিপোর্টিং, সেফটি অফিসার অপারেশন বা অ্যাডমিন কনসোলে প্রবেশ করুন।' },
  { en: 'Register a workspace account for your assigned role at Dhaka Unit A.', bn: 'ঢাকা ইউনিট A-তে নির্ধারিত ভূমিকার জন্য একটি কর্মপরিসর অ্যাকাউন্ট তৈরি করুন।' },
  { en: 'Select role', bn: 'ভূমিকা নির্বাচন করুন' },
  { en: 'SafeVoice reporting', bn: 'SafeVoice রিপোর্টিং' },
  { en: 'Cases & ShieldVerify', bn: 'কেস ও ShieldVerify' },
  { en: 'Full authority & tasks', bn: 'পূর্ণ কর্তৃত্ব ও দায়িত্ব' },
  { en: 'Full name', bn: 'পূর্ণ নাম' },
  { en: 'Facility / Department', bn: 'কারখানা / বিভাগ' },
  { en: 'Email address', bn: 'ইমেইল ঠিকানা' },
  { en: 'Password', bn: 'পাসওয়ার্ড' },
  { en: 'Enter password', bn: 'পাসওয়ার্ড লিখুন' },
  { en: 'Sign in to workspace', bn: 'কর্মপরিসরে লগইন করুন' },
  { en: 'Signing in…', bn: 'লগইন হচ্ছে…' },
  { en: 'Creating account…', bn: 'অ্যাকাউন্ট তৈরি হচ্ছে…' },
  { en: 'Please enter your full name, email address, and a password (at least 4 characters).', bn: 'পূর্ণ নাম, ইমেইল এবং কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড লিখুন।' },
  { en: 'Creating your workspace account…', bn: 'আপনার কর্মপরিসর অ্যাকাউন্ট তৈরি হচ্ছে…' },
  { en: 'Enter your email address and password to sign in.', bn: 'লগইনের জন্য ইমেইল ও পাসওয়ার্ড লিখুন।' },
  { en: 'Invalid email or password. Use one of the workspace credentials listed below.', bn: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। নিচের demo credential ব্যবহার করুন।' },

  { en: 'Operations', bn: 'অপারেশনস' },
  { en: 'Safety officer dashboard', bn: 'সেফটি অফিসার ড্যাশবোর্ড' },
  { en: 'Review HazardLink', bn: 'HazardLink পর্যালোচনা' },
  { en: 'Total reports', bn: 'মোট রিপোর্ট' },
  { en: 'Needs priority review', bn: 'অগ্রাধিকার পর্যালোচনা প্রয়োজন' },
  { en: 'Priority queue', bn: 'অগ্রাধিকার তালিকা' },
  { en: 'Search priority queue', bn: 'অগ্রাধিকার তালিকায় খুঁজুন' },
  { en: 'Search reference, area, or hazard', bn: 'রেফারেন্স, এলাকা বা ঝুঁকি খুঁজুন' },
  { en: 'Priority', bn: 'অগ্রাধিকার' },
  { en: 'Status', bn: 'অবস্থা' },
  { en: 'All priorities', bn: 'সব অগ্রাধিকার' },
  { en: 'All statuses', bn: 'সব অবস্থা' },
  { en: 'High priority', bn: 'উচ্চ অগ্রাধিকার' },
  { en: 'Medium priority', bn: 'মাঝারি অগ্রাধিকার' },
  { en: 'Immediate danger reported', bn: 'তাৎক্ষণিক বিপদের রিপোর্ট' },
  { en: 'Needs human review', bn: 'মানব পর্যালোচনা প্রয়োজন' },
  { en: 'Open', bn: 'খোলা' },
  { en: 'Recurring pattern', bn: 'পুনরাবৃত্ত pattern' },
  { en: 'Open case', bn: 'কেস খুলুন' },
  { en: 'Preview report', bn: 'রিপোর্ট দেখুন' },
  { en: 'Hide preview', bn: 'preview বন্ধ করুন' },
  { en: 'No matching reports', bn: 'কোনো মিল পাওয়া যায়নি' },
  { en: 'Needs attention', bn: 'মনোযোগ প্রয়োজন' },
  { en: 'Recurring hazard', bn: 'পুনরাবৃত্ত ঝুঁকি' },
  { en: 'AI-connected reports', bn: 'AI-সংযুক্ত রিপোর্ট' },
  { en: 'Review', bn: 'পর্যালোচনা' },
  { en: 'RiskPulse review aid', bn: 'RiskPulse পর্যালোচনা সহায়তা' },
  { en: 'Explainable mock suggestion', bn: 'ব্যাখ্যাযোগ্য mock suggestion' },
  { en: 'High review priority', bn: 'উচ্চ পর্যালোচনা অগ্রাধিকার' },
  { en: 'Severity', bn: 'তীব্রতা' },
  { en: 'Frequency', bn: 'ঘনত্ব' },
  { en: 'Unresolved duration', bn: 'অসমাধিত সময়কাল' },
  { en: 'Exposure', bn: 'Exposure' },
  { en: 'Officer override', bn: 'অফিসার override' },
  { en: 'No override', bn: 'কোনো override নেই' },
  { en: 'Record demo override', bn: 'Demo override সংরক্ষণ করুন' },
  { en: 'RecurrenceGuard comparison', bn: 'RecurrenceGuard তুলনা' },
  { en: 'Pending human review', bn: 'মানব পর্যালোচনার অপেক্ষায়' },
  { en: 'Confirm for investigation', bn: 'তদন্তের জন্য নিশ্চিত করুন' },
  { en: 'Reject suggestion', bn: 'পরামর্শ প্রত্যাখ্যান করুন' },
  { en: 'Immediate-danger guidance', bn: 'তাৎক্ষণিক বিপদের নির্দেশনা' },

  { en: 'Candidate hazard relationship', bn: 'সম্ভাব্য ঝুঁকি-সম্পর্ক' },
  { en: 'Candidate reports', bn: 'প্রার্থী রিপোর্ট' },
  { en: 'Review this report', bn: 'এই রিপোর্ট পর্যালোচনা করুন' },
  { en: 'Relationship map', bn: 'সম্পর্কের মানচিত্র' },
  { en: 'Shared review topic', bn: 'সম্মিলিত পর্যালোচনার বিষয়' },
  { en: 'Suggestion only', bn: 'শুধু suggestion' },
  { en: 'Selected report', bn: 'নির্বাচিত রিপোর্ট' },
  { en: 'Reference', bn: 'রেফারেন্স' },
  { en: 'Factory', bn: 'কারখানা' },
  { en: 'Area', bn: 'এলাকা' },
  { en: 'Asset', bn: 'যন্ত্র/সম্পদ' },
  { en: 'Not supplied', bn: 'দেওয়া হয়নি' },
  { en: 'Why these reports were suggested', bn: 'রিপোর্টগুলো কেন suggest করা হয়েছে' },
  { en: 'Available matching signals', bn: 'উপলভ্য matching signal' },
  { en: 'Uncertain match', bn: 'অনিশ্চিত মিল' },
  { en: 'Supporting:', bn: 'সহায়ক:' },
  { en: 'Contradiction:', bn: 'বিরোধী তথ্য:' },
  { en: 'Unknown:', bn: 'অজানা:' },
  { en: 'Context', bn: 'প্রেক্ষাপট' },
  { en: 'Uncertainty', bn: 'অনিশ্চয়তা' },
  { en: 'Human decision', bn: 'মানুষের সিদ্ধান্ত' },
  { en: 'Confirm relationship', bn: 'সম্পর্ক নিশ্চিত করুন' },
  { en: 'Reject relationship', bn: 'সম্পর্ক প্রত্যাখ্যান করুন' },
  { en: 'Reset decision', bn: 'সিদ্ধান্ত reset করুন' },
  { en: 'Open linked case', bn: 'সংযুক্ত কেস খুলুন' },
  { en: 'Cross-factory isolation check', bn: 'কারখানাভিত্তিক বিচ্ছিন্নতা যাচাই' },
  { en: 'Passed mock rule', bn: 'Mock rule সফল' },
  { en: 'Confirm this relationship?', bn: 'এই সম্পর্ক নিশ্চিত করবেন?' },
  { en: 'Reject this relationship?', bn: 'এই সম্পর্ক প্রত্যাখ্যান করবেন?' },
  { en: 'Cancel', bn: 'বাতিল' },

  { en: 'Reported hazard map', bn: 'রিপোর্টকৃত ঝুঁকি মানচিত্র' },
  { en: 'Department', bn: 'বিভাগ' },
  { en: 'All departments', bn: 'সব বিভাগ' },
  { en: 'Floor plan', bn: 'ফ্লোর প্ল্যান' },
  { en: 'Reported hotspot intensity:', bn: 'রিপোর্টকৃত hotspot intensity:' },
  { en: 'No reports', bn: 'কোনো রিপোর্ট নেই' },
  { en: 'High reported priority', bn: 'উচ্চ রিপোর্টকৃত অগ্রাধিকার' },
  { en: 'Priority legend', bn: 'অগ্রাধিকার নির্দেশিকা' },
  { en: 'Selected zone details', bn: 'নির্বাচিত এলাকার বিস্তারিত' },
  { en: 'Floor bay', bn: 'ফ্লোর বে' },
  { en: 'Reported observations', bn: 'রিপোর্টকৃত পর্যবেক্ষণ' },
  { en: 'High-priority cases', bn: 'উচ্চ-অগ্রাধিকার কেস' },
  { en: 'Priority indicator', bn: 'অগ্রাধিকার সূচক' },
  { en: 'Safety notice', bn: 'নিরাপত্তা বার্তা' },

  { en: 'Management & Impact Dashboard', bn: 'ব্যবস্থাপনা ও প্রভাব ড্যাশবোর্ড' },
  { en: 'Reporting period', bn: 'রিপোর্টিং সময়কাল' },
  { en: 'Operations Queue', bn: 'অপারেশনস তালিকা' },
  { en: 'Export report', bn: 'রিপোর্ট export করুন' },
  { en: 'Verified resolution rate', bn: 'যাচাইকৃত সমাধানের হার' },
  { en: 'Median response time', bn: 'মধ্যম response time' },
  { en: 'Verified closures', bn: 'যাচাইকৃত সমাধান' },
  { en: 'Open cases', bn: 'খোলা কেস' },
  { en: 'Corrective-action completion', bn: 'সংশোধনী কাজ সম্পন্ন' },
  { en: 'Recurrence trends', bn: 'পুনরাবৃত্তির trend' },
  { en: 'Pattern, not certainty', bn: 'Pattern, নিশ্চিত প্রমাণ নয়' },
  { en: 'Resolution & case status', bn: 'সমাধান ও কেসের অবস্থা' },
  { en: 'Open & in-progress', bn: 'খোলা ও চলমান' },
  { en: 'Department statistics', bn: 'বিভাগভিত্তিক পরিসংখ্যান' },
  { en: 'Aggregate only', bn: 'শুধু aggregate data' },
  { en: 'Reports', bn: 'রিপোর্ট' },
  { en: 'Overdue', bn: 'বিলম্বিত' },
  { en: 'SDG Impact Metrics & Alignment', bn: 'SDG প্রভাব সূচক ও সামঞ্জস্য' },
  { en: 'Verified safe closures', bn: 'যাচাইকৃত নিরাপদ সমাধান' },
  { en: 'Protected worker voice', bn: 'সুরক্ষিত শ্রমিক কণ্ঠ' },
  { en: 'Officer Task Assignment (Admin Authority)', bn: 'অফিসারের দায়িত্ব বণ্টন (অ্যাডমিন কর্তৃত্ব)' },
  { en: 'Full Admin Control', bn: 'পূর্ণ অ্যাডমিন নিয়ন্ত্রণ' },
  { en: 'Active case', bn: 'সক্রিয় কেস' },
  { en: 'Assign Safety Officer', bn: 'সেফটি অফিসার নির্ধারণ' },
  { en: 'Assign Action Owner', bn: 'কাজের দায়িত্বপ্রাপ্ত ব্যক্তি নির্ধারণ' },
  { en: 'Assign task', bn: 'দায়িত্ব দিন' },
  { en: 'Manage case directly', bn: 'সরাসরি কেস পরিচালনা করুন' },
  { en: 'Metric definitions', bn: 'সূচকের সংজ্ঞা' },
  { en: 'Median response', bn: 'মধ্যম response' },

  { en: 'Case summary', bn: 'কেস সারসংক্ষেপ' },
  { en: 'Hazard category', bn: 'ঝুঁকির ধরন' },
  { en: 'Location', bn: 'স্থান' },
  { en: 'Assigned officer', bn: 'নির্ধারিত অফিসার' },
  { en: 'Action owner', bn: 'কাজের দায়িত্বপ্রাপ্ত ব্যক্তি' },
  { en: 'Due date', bn: 'শেষ তারিখ' },
  { en: 'ShieldVerify review', bn: 'ShieldVerify পর্যালোচনা' },
  { en: 'Verifier inspection note', bn: 'যাচাইকারীর পরিদর্শন নোট' },
  { en: 'Verify closure', bn: 'সমাধান যাচাই করুন' },
  { en: 'Reopen case', bn: 'কেস পুনরায় খুলুন' },
  { en: 'Worker reopening request', bn: 'শ্রমিকের পুনরায় খোলার অনুরোধ' },
  { en: 'Verification status', bn: 'যাচাইয়ের অবস্থা' },
  { en: 'Linked source reports', bn: 'সংযুক্ত মূল রিপোর্ট' },
  { en: 'Original worker submission', bn: 'শ্রমিকের মূল জমা' },
  { en: 'Case timeline', bn: 'কেস timeline' },
  { en: 'Corrective action', bn: 'সংশোধনী কাজ' },
  { en: 'Remediation evidence', bn: 'সমাধানের প্রমাণ' },
  { en: 'Update action', bn: 'কাজ update করুন' },
  { en: 'Save action', bn: 'কাজ সংরক্ষণ করুন' },
  { en: 'Action description', bn: 'কাজের বিবরণ' },
  { en: 'Action status', bn: 'কাজের অবস্থা' },
  { en: 'Planned', bn: 'পরিকল্পিত' },
  { en: 'In progress', bn: 'চলমান' },
  { en: 'Action completed', bn: 'কাজ সম্পন্ন' },
  { en: 'Evidence', bn: 'প্রমাণ' },
  { en: 'Audit trail', bn: 'Audit trail' },
  { en: 'Assignment', bn: 'দায়িত্ব বণ্টন' },
  { en: 'Save assignment', bn: 'দায়িত্ব সংরক্ষণ করুন' },

  { en: 'Workspace Settings', bn: 'কর্মপরিসর সেটিংস' },
  { en: 'Manage your profile, notifications, and role-specific safety workflow preferences.', bn: 'আপনার profile, notification এবং ভূমিকা-নির্দিষ্ট নিরাপত্তা preference পরিচালনা করুন।' },
  { en: 'Account & Profile', bn: 'অ্যাকাউন্ট ও profile' },
  { en: 'Display name', bn: 'প্রদর্শিত নাম' },
  { en: 'Workspace email', bn: 'কর্মপরিসর ইমেইল' },
  { en: 'Assigned facility', bn: 'নির্ধারিত কারখানা' },
  { en: 'Preferred language', bn: 'পছন্দের ভাষা' },
  { en: 'Notification Preferences', bn: 'Notification preference' },
  { en: 'Urgent safety & emergency alerts', bn: 'জরুরি নিরাপত্তা ও বিপদ alert' },
  { en: 'Case status & verification updates', bn: 'কেস ও যাচাই update' },
  { en: 'SafeVoice Reporting Preferences', bn: 'SafeVoice রিপোর্টিং preference' },
  { en: 'Request protected reporting by default', bn: 'Default হিসেবে সুরক্ষিত রিপোর্টিং চান' },
  { en: 'Show Bangla transcript review for voice notes', bn: 'ভয়েস নোটের বাংলা transcript review দেখান' },
  { en: 'Default floor', bn: 'Default তলা' },
  { en: 'Default department', bn: 'Default বিভাগ' },
  { en: 'Safety Officer Workflow Settings', bn: 'সেফটি অফিসার workflow সেটিংস' },
  { en: 'Admin Governance & Escalation Settings', bn: 'অ্যাডমিন governance ও escalation সেটিংস' },
  { en: 'Save settings', bn: 'সেটিংস সংরক্ষণ করুন' },
  { en: 'Reset defaults', bn: 'Default reset করুন' },
  { en: 'Sign out', bn: 'লগআউট' },
  { en: 'Settings saved for your current workspace role.', bn: 'বর্তমান ভূমিকার সেটিংস সংরক্ষিত হয়েছে।' },
  { en: 'Settings restored to role defaults.', bn: 'ভূমিকার default সেটিংস ফিরিয়ে আনা হয়েছে।' },
  { en: 'Preferences below are stored locally in this browser for your active demo role and do not modify server-side access policies.', bn: 'নিচের পছন্দগুলো এই browser-এ বর্তমান demo ভূমিকার জন্য সংরক্ষিত হয়; server-এর access policy বদলায় না।' },
  { en: 'Dhaka Unit A — Garments Factory', bn: 'ঢাকা ইউনিট A — গার্মেন্টস ফ্যাক্টরি' },
  { en: 'Dhaka Unit B — Dyeing & Finishing', bn: 'ঢাকা ইউনিট B — ডাইং ও ফিনিশিং' },
  { en: 'Receive immediate notifications for high-risk or emergency-flagged reports.', bn: 'উচ্চ ঝুঁকি বা জরুরি হিসেবে চিহ্নিত রিপোর্টের notification সঙ্গে সঙ্গে পান।' },
  { en: 'Notify when actions are assigned, completed, reopened, or verified.', bn: 'কাজ নির্ধারণ, সম্পন্ন, পুনরায় খোলা বা যাচাই হলে notification পান।' },
  { en: 'Pre-select identity protection request on new SafeVoice submissions.', bn: 'নতুন SafeVoice রিপোর্টে পরিচয় সুরক্ষার অনুরোধ আগে থেকেই বেছে রাখুন।' },
  { en: 'Display editable AI transcript panel when voice audio is attached (original audio stays unchanged).', bn: 'ভয়েস অডিও থাকলে সম্পাদনযোগ্য AI transcript দেখান (মূল অডিও অপরিবর্তিত থাকবে)।' },
  { en: 'Ground floor', bn: 'নিচতলা' },
  { en: 'Default report queue order', bn: 'রিপোর্ট তালিকার default ক্রম' },
  { en: 'RiskPulse priority first', bn: 'RiskPulse অগ্রাধিকার আগে' },
  { en: 'Newest submissions first', bn: 'নতুন রিপোর্ট আগে' },
  { en: 'Overdue action reminder window', bn: 'বিলম্বিত কাজ মনে করানোর সময়' },
  { en: '24 hours before due date', bn: 'শেষ সময়ের ২৪ ঘণ্টা আগে' },
  { en: '48 hours before due date', bn: 'শেষ সময়ের ৪৮ ঘণ্টা আগে' },
  { en: 'Expand HazardLink supporting & contradictory evidence', bn: 'HazardLink-এর সহায়ক ও বিরোধী প্রমাণ খুলে দেখান' },
  { en: 'Show full evidence comparison by default when reviewing candidate report links.', bn: 'সম্ভাব্য report link পর্যালোচনায় default হিসেবে সম্পূর্ণ প্রমাণের তুলনা দেখান।' },
  { en: 'Default analytics period', bn: 'Analytics-এর default সময়কাল' },
  { en: 'Last 7 days', bn: 'গত ৭ দিন' },
  { en: 'Last 30 days', bn: 'গত ৩০ দিন' },
  { en: 'Last 90 days', bn: 'গত ৯০ দিন' },
  { en: 'Overdue escalation SLA threshold', bn: 'বিলম্ব escalation-এর SLA সীমা' },
  { en: '24 hours', bn: '২৪ ঘণ্টা' },
  { en: '48 hours', bn: '৪৮ ঘণ্টা' },
  { en: '72 hours', bn: '৭২ ঘণ্টা' },
  { en: 'RecurrenceGuard alert sensitivity', bn: 'RecurrenceGuard alert sensitivity' },
  { en: 'Standard (match same floor & hazard category)', bn: 'Standard (একই তলা ও ঝুঁকির ধরন মেলে)' },
  { en: 'Strict (flag cross-department recurring patterns)', bn: 'Strict (বিভাগজুড়ে পুনরাবৃত্ত pattern চিহ্নিত করে)' },
  { en: 'Protected-reporting identities remain masked in Management analytics and require authorized Safety Officer / Admin audit logging to inspect.', bn: 'Management analytics-এ সুরক্ষিত রিপোর্টের পরিচয় গোপন থাকে; দেখতে অনুমোদিত Safety Officer / Admin audit logging প্রয়োজন।' },
  { en: 'Logout & clear session', bn: 'লগআউট করে session মুছুন' },

  { en: 'Priority queue', bn: 'অগ্রাধিকার তালিকা' },
  { en: 'All priorities', bn: 'সব অগ্রাধিকার' },
  { en: 'High priority', bn: 'উচ্চ অগ্রাধিকার' },
  { en: 'Immediate danger reported', bn: 'তাৎক্ষণিক বিপদ রিপোর্ট হয়েছে' },
  { en: 'Medium priority', bn: 'মাঝারি অগ্রাধিকার' },
  { en: 'All statuses', bn: 'সব অবস্থা' },
  { en: 'Needs human review', bn: 'মানুষের পর্যালোচনা প্রয়োজন' },
  { en: 'Open', bn: 'খোলা' },
  { en: 'Recurring pattern', bn: 'পুনরাবৃত্ত pattern' },
  { en: 'No matching reports', bn: 'মিলে এমন রিপোর্ট নেই' },
  { en: 'Adjust your search or filters to view other reports in this period.', bn: 'এই সময়ের অন্য রিপোর্ট দেখতে search বা filter বদলান।' },
  { en: 'AI-derived output', bn: 'AI তৈরি করা ফলাফল' },
  { en: 'Suggestion only · Missing information must not be treated as low risk.', bn: 'শুধু পরামর্শ · তথ্য না থাকাকে কম ঝুঁকি ধরা যাবে না।' },
  { en: 'Needs attention', bn: 'মনোযোগ প্রয়োজন' },
  { en: 'Recurring hazard', bn: 'পুনরাবৃত্ত ঝুঁকি' },
  { en: 'AI-connected reports', bn: 'AI-সংযুক্ত রিপোর্ট' },
  { en: 'Three due dates have passed', bn: 'তিনটি কাজের সময়সীমা পেরিয়েছে' },
  { en: 'RiskPulse review aid', bn: 'RiskPulse পর্যালোচনা সহায়তা' },
  { en: 'High review priority', bn: 'উচ্চ পর্যালোচনা অগ্রাধিকার' },
  { en: 'Severity', bn: 'তীব্রতা' },
  { en: 'Possible contact with moving machinery', bn: 'চলন্ত যন্ত্রাংশে স্পর্শের সম্ভাবনা' },
  { en: 'Frequency', bn: 'ঘটনার সংখ্যা' },
  { en: '3 reports in 2 working days', bn: '২ কর্মদিবসে ৩টি রিপোর্ট' },
  { en: 'Unresolved duration', bn: 'অসমাধিত থাকার সময়' },
  { en: '2 days open', bn: '২ দিন ধরে খোলা' },
  { en: 'Exposure', bn: 'কতজন ঝুঁকিতে' },
  { en: 'Unknown — worker count not provided', bn: 'অজানা — শ্রমিকের সংখ্যা দেওয়া হয়নি' },
  { en: 'No override', bn: 'কোনো override নেই' },
  { en: 'Escalate to immediate review', bn: 'তাৎক্ষণিক পর্যালোচনায় পাঠান' },
  { en: 'Lower priority — evidence required', bn: 'অগ্রাধিকার কমান — প্রমাণ প্রয়োজন' },
  { en: 'Save priority override', bn: 'অগ্রাধিকার override সংরক্ষণ করুন' },
  { en: 'Priority override saved with officer review attribution.', bn: 'অফিসারের পর্যালোচনাসহ অগ্রাধিকার override সংরক্ষিত হয়েছে।' },
  { en: 'RecurrenceGuard comparison', bn: 'RecurrenceGuard তুলনা' },
  { en: 'Immediate-danger guidance', bn: 'তাৎক্ষণিক বিপদের নির্দেশনা' },

  { en: 'No reports recorded', bn: 'কোনো রিপোর্ট রেকর্ড হয়নি' },
  { en: 'Medium reported priority', bn: 'মাঝারি রিপোর্টকৃত অগ্রাধিকার' },
  { en: 'Unit A · Ground & Production Floor', bn: 'ইউনিট A · নিচতলা ও উৎপাদন তলা' },
  { en: 'MAIN SAFETY CORRIDOR · EXIT 1–3', bn: 'প্রধান নিরাপত্তা করিডর · এক্সিট ১–৩' },
  { en: 'An unreported department is not necessarily safe. Zero-report areas only indicate no hazards have been logged there yet.', bn: 'যে বিভাগে রিপোর্ট নেই সেটি অবশ্যই নিরাপদ—এমন নয়। শূন্য রিপোর্ট শুধু বোঝায় সেখানে এখনো কোনো ঝুঁকি নথিভুক্ত হয়নি।' },

  { en: 'Selected report', bn: 'নির্বাচিত রিপোর্ট' },
  { en: 'Reference', bn: 'রেফারেন্স' },
  { en: 'Factory', bn: 'কারখানা' },
  { en: 'Area', bn: 'এলাকা' },
  { en: 'Asset', bn: 'যন্ত্র/সম্পদ' },
  { en: 'Not supplied', bn: 'দেওয়া হয়নি' },
  { en: 'Matching explanation', bn: 'মিলের ব্যাখ্যা' },
  { en: 'Human confirmation', bn: 'মানুষের নিশ্চিতকরণ' },
  { en: 'Only a Safety Officer or Admin can record a HazardLink decision.', bn: 'শুধু Safety Officer বা Admin HazardLink সিদ্ধান্ত রেকর্ড করতে পারবেন।' },
  { en: 'Decision recorded in the case timeline. Reports remain preserved individually.', bn: 'সিদ্ধান্ত case timeline-এ রেকর্ড হয়েছে। প্রতিটি রিপোর্ট আলাদাভাবে সংরক্ষিত আছে।' },
  { en: 'All candidates belong to the same facility', bn: 'সব সম্ভাব্য রিপোর্ট একই কারখানার' },
  { en: 'A similar report from another factory would remain separate and would not be offered for automatic linking.', bn: 'অন্য কারখানার একই ধরনের রিপোর্ট আলাদা থাকবে এবং automatic linking-এর জন্য দেখানো হবে না।' },

  { en: 'Case ID', bn: 'কেস ID' },
  { en: 'Deadline', bn: 'শেষ সময়' },
  { en: 'Status', bn: 'অবস্থা' },
  { en: 'Priority', bn: 'অগ্রাধিকার' },
  { en: 'H04 · Machinery hazards', bn: 'H04 · যন্ত্রপাতির ঝুঁকি' },
  { en: 'Inspection note', bn: 'পরিদর্শন নোট' },
  { en: 'Corrective action marked completed', bn: 'সংশোধনী কাজ সম্পন্ন হিসেবে চিহ্নিত' },
  { en: 'Remediation evidence attached', bn: 'সমাধানের প্রমাণ সংযুক্ত' },
  { en: 'Inspection note recorded', bn: 'পরিদর্শন নোট লেখা হয়েছে' },
  { en: 'Verification', bn: 'যাচাই' },
  { en: 'Report submitted', bn: 'রিপোর্ট জমা হয়েছে' },
  { en: 'Officer opened the case', bn: 'অফিসার কেস খুলেছেন' },
  { en: 'Corrective action assigned', bn: 'সংশোধনী কাজ নির্ধারিত হয়েছে' },
  { en: 'No remediation evidence submitted', bn: 'সমাধানের কোনো প্রমাণ জমা হয়নি' },
  { en: 'Add a photo or inspection record to represent evidence for verifier review.', bn: 'যাচাইকারীর পর্যালোচনার জন্য ছবি বা inspection record যোগ করুন।' },
  { en: 'Only a Safety Officer or Admin can update corrective actions.', bn: 'শুধু Safety Officer বা Admin সংশোধনী কাজ update করতে পারবেন।' },
  { en: 'Owner', bn: 'দায়িত্বপ্রাপ্ত' },
  { en: 'Original evidence unavailable', bn: 'মূল প্রমাণ পাওয়া যায়নি' },
  { en: 'No audio or photo attachments were included in the initial report.', bn: 'প্রথম রিপোর্টে কোনো অডিও বা ছবি ছিল না।' },
  { en: 'Safety officer — Shift A', bn: 'সেফটি অফিসার — শিফট A' },
  { en: 'Senior safety officer', bn: 'সিনিয়র সেফটি অফিসার' },
  { en: 'Operations supervisor', bn: 'অপারেশনস সুপারভাইজার' },
  { en: 'Line maintenance team', bn: 'লাইন রক্ষণাবেক্ষণ দল' },
  { en: 'Electrical maintenance team', bn: 'ইলেকট্রিক্যাল রক্ষণাবেক্ষণ দল' },
  { en: 'Production supervisor', bn: 'উৎপাদন সুপারভাইজার' },
  { en: 'Assignment is read-only for the current role.', bn: 'বর্তমান ভূমিকা থেকে দায়িত্ব বণ্টন শুধু দেখা যাবে।' },

  { en: 'Incident', bn: 'দুর্ঘটনা' },
  { en: 'Near miss', bn: 'অল্পের জন্য' },
  { en: 'Hazard', bn: 'ঝুঁকি' },
  { en: 'Someone was injured or property was damaged', bn: 'কেউ আহত হয়েছেন বা ক্ষতি হয়েছে' },
  { en: 'An accident almost happened, but did not', bn: 'দুর্ঘটনা হতে পারত, কিন্তু হয়নি' },
  { en: 'A possible danger in the workplace', bn: 'কাজের জায়গায় বিপদের সম্ভাবনা' },
  { en: 'New report', bn: 'নতুন রিপোর্ট' },
  { en: 'Report tracking', bn: 'রিপোর্টের খোঁজ' },
  { en: 'Menu', bn: 'মেনু' },
  { en: 'Worker portal', bn: 'শ্রমিক পোর্টাল' },
  { en: 'Your voice, your right', bn: 'আপনার কণ্ঠ, আপনার অধিকার' },
  { en: 'Safety support', bn: 'নিরাপত্তা সহায়তা' },
  { en: 'Main navigation', bn: 'প্রধান নেভিগেশন' },
  { en: 'Report a hazard', bn: 'ঝুঁকির কথা জানান' },
  { en: 'Find by reference', bn: 'রেফারেন্স দিয়ে দেখুন' },
  { en: 'Settings (Settings)', bn: 'সেটিংস (Settings)' },
  { en: 'Preferences and privacy', bn: 'পছন্দ ও গোপনীয়তা' },
  { en: 'Need help?', bn: 'সাহায্য দরকার?' },
  { en: 'If there is immediate danger, move to a safe place first and notify the responsible person.', bn: 'তাৎক্ষণিক বিপদে আগে নিরাপদ জায়গায় যান এবং দায়িত্বপ্রাপ্ত ব্যক্তিকে জানান।' },
  { en: 'A safe workplace is everyone’s right', bn: 'নিরাপদ কর্মস্থল, সবার অধিকার' },
  { en: 'Tell us what happened', bn: 'আপনার কথা জানান' },
  { en: 'Find your report', bn: 'আপনার রিপোর্ট খুঁজুন' },
  { en: 'Tell us if you see a workplace hazard or an accident occurs.', bn: 'কর্মস্থলে কোনো ঝুঁকি দেখলে বা দুর্ঘটনা ঘটলে আমাদের জানান।' },
  { en: 'You have a previous report', bn: 'আপনার আগের রিপোর্ট আছে' },
  { en: 'View', bn: 'দেখুন' },
  { en: 'What happened?', bn: 'কী ঘটেছে?' },
  { en: 'Choose the report type', bn: 'রিপোর্টের ধরন বেছে নিন' },
  { en: 'Report type', bn: 'রিপোর্টের ধরন' },
  { en: 'Share your experience', bn: 'আপনার অভিজ্ঞতা বলুন' },
  { en: 'Write or record your voice—whichever is easier for you', bn: 'লিখুন বা কণ্ঠে রেকর্ড করুন—যেটি আপনার জন্য সহজ' },
  { en: 'Recording…', bn: 'রেকর্ড হচ্ছে…' },
  { en: 'Your audio has been recorded', bn: 'আপনার অডিও রেকর্ড হয়েছে' },
  { en: 'Speak now', bn: 'কণ্ঠে বলুন' },
  { en: 'Your words will remain as original audio; no automatic transcript is active', bn: 'আপনার কথা অডিও হিসেবে থাকবে; কোনো AI ট্রান্সক্রিপশন চালু নেই' },
  { en: 'Stop', bn: 'থামান' },
  { en: 'Record again', bn: 'আবার রেকর্ড' },
  { en: 'Start recording', bn: 'রেকর্ড শুরু' },
  { en: 'Original recorded audio', bn: 'মূল রেকর্ড করা অডিও' },
  { en: 'Remove audio', bn: 'অডিও সরান' },
  { en: 'Review AI transcript', bn: 'এআই ট্রান্সক্রিপ্ট পর্যালোচনা' },
  { en: 'The original audio will remain unchanged', bn: 'মূল অডিও অপরিবর্তিত থাকবে' },
  { en: 'Test transcript', bn: 'ট্রান্সক্রিপ্ট পরীক্ষা' },
  { en: 'Generate transcript', bn: 'ট্রান্সক্রিপ্ট তৈরি করুন' },
  { en: 'Audio unclear', bn: 'অডিও অস্পষ্ট হলে' },
  { en: 'Transcription in progress… You can still submit the report.', bn: 'ট্রান্সক্রিপশন প্রক্রিয়াধীন… রিপোর্ট জমা দেওয়া এখনো সম্ভব।' },
  { en: 'AI could not understand the audio. You can submit the original audio.', bn: 'এআই অডিও বুঝতে পারেনি। মূল অডিওসহ রিপোর্ট জমা দেওয়া যাবে।' },
  { en: 'Transcript ready—review and correct it before submission.', bn: 'ট্রান্সক্রিপ্ট তৈরি হয়েছে—জমা দেওয়ার আগে প্রয়োজনে সংশোধন করুন।' },
  { en: 'Correct what was said in the recording', bn: 'রেকর্ডে কী বলা হয়েছে তা লিখে সংশোধন করুন' },
  { en: 'You can submit the original audio even without a transcript.', bn: 'ট্রান্সক্রিপ্ট না পেলেও মূল অডিওসহ রিপোর্ট জমা দেওয়া যাবে।' },
  { en: 'Or write', bn: 'অথবা লিখুন' },
  { en: 'Your description', bn: 'আপনার বর্ণনা' },
  { en: '(optional, audio attached)', bn: '(ঐচ্ছিক, অডিও সংযুক্ত)' },
  { en: '(write here if no audio)', bn: '(অডিও না দিলে লিখুন)' },
  { en: 'Describe what you saw or what happened in your own words…', bn: 'কী দেখেছেন বা কী ঘটেছে, নিজের ভাষায় লিখুন…' },
  { en: 'Write what you know—you can report even if some information is missing.', bn: 'যতটুকু জানেন লিখুন—সব তথ্য এখনই না থাকলেও রিপোর্ট করতে পারেন।' },
  { en: 'Select an audio file', bn: 'অডিও ফাইল নির্বাচন করুন' },
  { en: 'Add an existing audio file', bn: 'আগে থেকে থাকা অডিও যোগ করুন' },
  { en: 'AI hazard analysis (advisory)', bn: 'AI ঝুঁকি বিশ্লেষণ (সহায়ক তথ্য)' },
  { en: 'Separate from the original submission', bn: 'মূল জমা দেওয়া তথ্য থেকে আলাদা' },
  { en: 'View analysis', bn: 'বিশ্লেষণ দেখুন' },
  { en: 'More information', bn: 'আরও তথ্য' },
  { en: 'Add a photo or select a location', bn: 'ছবি যোগ করুন বা স্থান নির্বাচন করুন' },
  { en: 'Optional', bn: 'ঐচ্ছিক' },
  { en: 'Add photo', bn: 'ছবি যুক্ত করুন' },
  { en: 'Photos are kept as evidence only; hazards are not detected automatically.', bn: 'ছবি শুধু প্রমাণ হিসেবে রাখা হবে; স্বয়ংক্রিয়ভাবে ঝুঁকি শনাক্ত করা হয় না।' },
  { en: 'Select evidence photo', bn: 'প্রমাণের ছবি নির্বাচন করুন' },
  { en: 'Choose photo', bn: 'ছবি বাছুন' },
  { en: 'Your selected evidence photo', bn: 'আপনার নির্বাচিত প্রমাণের ছবি' },
  { en: 'Remove photo', bn: 'ছবি সরান' },
  { en: 'Factory and work location', bn: 'কারখানা ও কাজের স্থান' },
  { en: 'Select from the list', bn: 'তালিকা থেকে নির্বাচন করুন' },
  { en: 'Building', bn: 'বিল্ডিং' },
  { en: 'Floor', bn: 'তলা' },
  { en: '3rd floor', bn: '৩য় তলা' },
  { en: '4th floor', bn: '৪র্থ তলা' },
  { en: 'Sewing department', bn: 'সেলাই বিভাগ' },
  { en: 'Finishing department', bn: 'ফিনিশিং বিভাগ' },
  { en: 'Storage department', bn: 'স্টোর বিভাগ' },
  { en: 'Request to protect your identity', bn: 'আপনার পরিচয় গোপন রাখার অনুরোধ' },
  { en: 'Selecting this marks a request to protect your identity. Who can view the report and whether full anonymity is possible depend on the real system policy.', bn: 'এটি বেছে নিলে পরিচয় গোপন রাখার অনুরোধ হিসেবে চিহ্নিত হবে। কে রিপোর্ট দেখতে পারবেন বা সম্পূর্ণ বেনামি রাখা যাবে কি না—তা বাস্তব সিস্টেমের নীতির ওপর নির্ভর করে।' },
  { en: 'Request identity protection', bn: 'পরিচয় গোপন রাখার অনুরোধ করুন' },
  { en: 'I request identity protection', bn: 'পরিচয় গোপন রাখার অনুরোধ করছি' },
  { en: 'Your report will be stored securely', bn: 'আপনার রিপোর্ট সুরক্ষিতভাবে সংরক্ষিত হবে' },
  { en: 'and reviewed by the safety team.', bn: 'এবং নিরাপত্তা দল পর্যালোচনা করবে।' },
  { en: 'Creating report…', bn: 'রিপোর্ট তৈরি হচ্ছে…' },
  { en: 'Submit report', bn: 'রিপোর্ট জমা দিন' },
  { en: 'Your report information', bn: 'আপনার রিপোর্টের তথ্য' },
  { en: 'Find report', bn: 'রিপোর্টের খোঁজ' },
  { en: 'Find your report using the reference number.', bn: 'রেফারেন্স নম্বর দিয়ে আপনার রিপোর্ট খুঁজুন।' },
  { en: 'Enter reference number', bn: 'রেফারেন্স নম্বর লিখুন' },
  { en: 'Report reference', bn: 'রিপোর্ট রেফারেন্স' },
  { en: 'For example: SS-2026-000001', bn: 'যেমন: SS-2026-000001' },
  { en: 'Search', bn: 'খুঁজুন' },
  { en: 'Enter the reference number from your submitted report.', bn: 'আপনার জমা দেওয়া রিপোর্টের রেফারেন্স নম্বরটি লিখুন।' },
  { en: 'Report received successfully', bn: 'রিপোর্ট সফলভাবে গ্রহণ করা হয়েছে' },
  { en: 'Ready for safety team review', bn: 'নিরাপত্তা দল পর্যালোচনার জন্য প্রস্তুত' },
  { en: 'Copy', bn: 'কপি' },
  { en: 'Type', bn: 'ধরন' },
  { en: 'Created', bn: 'তৈরি হয়েছে' },
  { en: 'Privacy', bn: 'গোপনীয়তা' },
  { en: 'Identity protection requested', bn: 'পরিচয় গোপন রাখার অনুরোধ' },
  { en: 'Original submitted content', bn: 'মূল জমাদেওয়া বিষয়বস্তু' },
  { en: 'Audio:', bn: 'অডিও:' },
  { en: 'Photo:', bn: 'ছবি:' },
  { en: 'Corrected transcript:', bn: 'সংশোধিত ট্রান্সক্রিপ্ট:' },
  { en: 'Report received', bn: 'রিপোর্ট গ্রহণ করা হয়েছে' },
  { en: 'Stored in the system', bn: 'সিস্টেমে সংরক্ষিত' },
  { en: 'Human review in progress', bn: 'মানুষের পর্যালোচনা চলছে' },
  { en: 'Safety officer and HazardLink review', bn: 'নিরাপত্তা কর্মকর্তা ও HazardLink পর্যালোচনা' },
  { en: 'Resolution and verification pending', bn: 'সমাধান ও যাচাই বাকি' },
  { en: 'Completion will be reviewed and verified', bn: 'কর্মসম্পন্ন হয়েছে কি না, যাচাই করা হবে' },
  { en: 'Reopening request recorded', bn: 'পুনরায় খোলার অনুরোধ রেকর্ড করা হয়েছে' },
  { en: 'The issue is not resolved—describe your request', bn: 'সমাধান সম্পূর্ণ হয়নি—অনুরোধ লিখুন' },
  { en: 'Describe what remains unsafe or incomplete', bn: 'কোনো ঝুঁকি এখনো আছে বা কাজটি ঠিক হয়নি লিখুন' },
  { en: 'Request reopening', bn: 'পুনরায় খোলার অনুরোধ দিন' },
  { en: 'Submit another report', bn: 'নতুন আরেকটি রিপোর্ট করুন' },
  { en: 'This reference number was not found. Check it and try again.', bn: 'এই রেফারেন্স নম্বরটি খুঁজে পাওয়া যায়নি। সঠিক রেফারেন্স দিয়ে আবার চেষ্টা করুন।' },
  { en: 'Safety information', bn: 'নিরাপত্তার কথা' },
  { en: 'Support', bn: 'সহায়তা' },
  { en: 'Emergency guidance', bn: 'জরুরি নির্দেশনা' },
  { en: 'Are you in immediate danger?', bn: 'এখনই বিপদে আছেন?' },
  { en: 'Do not wait for AI or report processing. If safe, move away from the danger and notify the nearest responsible person or safety representative.', bn: 'AI বা রিপোর্ট প্রক্রিয়ার জন্য অপেক্ষা করবেন না। নিরাপদ হলে বিপদের জায়গা থেকে সরে যান এবং কাছের দায়িত্বপ্রাপ্ত ব্যক্তি বা নিরাপত্তা প্রতিনিধিকে জানান।' },
  { en: 'Emergency contact guidance', bn: 'জরুরি যোগাযোগ নির্দেশিকা' },
  { en: 'On-site safety desk: contact the factory-approved emergency number', bn: 'অন-সাইট সেফটি ডেস্ক: কারখানার নির্ধারিত জরুরি নম্বরে যোগাযোগ করুন' },
  { en: 'Independent safety support information (RSC)', bn: 'স্বাধীন নিরাপত্তা সহায়তা তথ্য (RSC)' },
  { en: 'Your safety comes first', bn: 'আপনার নিরাপত্তা আগে' },
  { en: 'Reporting steps', bn: 'রিপোর্ট করার ধাপ' },
  { en: 'Your report', bn: 'আপনার কথা' },
  { en: 'Report the incident or hazard', bn: 'ঘটনা বা ঝুঁকি জানান' },
  { en: 'Human review', bn: 'মানুষের পর্যালোচনা' },
  { en: 'The safety team will review it', bn: 'নিরাপত্তা টিম যাচাই করবে' },
  { en: 'Resolution and verification', bn: 'সমাধান ও যাচাই' },
  { en: 'Work will be verified after completion', bn: 'কাজ শেষে যাচাই হবে' },
  { en: 'AI is advisory only', bn: 'AI শুধু সহায়ক' },
  { en: 'AI may suggest report links or risk, but people make the decision.', bn: 'রিপোর্টের সংযোগ বা ঝুঁকি AI সাজেস্ট করতে পারে, কিন্তু সিদ্ধান্ত নেন মানুষ।' },
  { en: 'Your report privacy matters', bn: 'আপনার রিপোর্টের গোপনীয়তা গুরুত্বপূর্ণ' },
  { en: 'Move to safety in immediate danger—do not wait for AI.', bn: 'তাৎক্ষণিক বিপদে নিরাপদ জায়গায় যান—AI-এর জন্য অপেক্ষা করবেন না।' },
  { en: 'Audio recording is unavailable in this browser. You can submit a written report below.', bn: 'এই ব্রাউজারে অডিও রেকর্ড করা যাচ্ছে না। চাইলে নিচে লিখে রিপোর্ট দিন।' },
  { en: 'Microphone could not start. Allow permission or submit a written report.', bn: 'মাইক্রোফোন চালু করা যায়নি। অনুমতি দিন, অথবা লিখে রিপোর্ট করুন।' },
  { en: 'Write a report or record your voice.', bn: 'রিপোর্ট লিখুন অথবা কণ্ঠে রেকর্ড করুন।' },
  { en: 'Reference copied', bn: 'রেফারেন্স কপি হয়েছে' },
  { en: 'Could not copy—write down the reference manually', bn: 'কপি করা যায়নি—রেফারেন্সটি হাতে লিখে রাখুন' },

  { en: 'Frontend state preview', bn: 'Frontend state preview' },
  { en: 'Ready', bn: 'প্রস্তুত' },
  { en: 'Loading', bn: 'লোড হচ্ছে' },
  { en: 'Empty', bn: 'খালি' },
  { en: 'Error', bn: 'ত্রুটি' },
  { en: 'Return to ready state', bn: 'প্রস্তুত অবস্থায় ফিরুন' },
]

const dictionaries = {
  en: new Map(entries.flatMap((entry) => [[entry.en, entry.en], [entry.bn, entry.en]])),
  bn: new Map(entries.flatMap((entry) => [[entry.en, entry.bn], [entry.bn, entry.bn]])),
}

const STORAGE_KEY = 'shromikshield-language'

function localizeText(text: string, language: Language) {
  const leading = text.match(/^\s*/)?.[0] ?? ''
  const trailing = text.match(/\s*$/)?.[0] ?? ''
  const core = text.trim()
  if (!core) return text
  const exact = dictionaries[language].get(core)
  if (exact) return `${leading}${exact}${trailing}`

  const roleMatch = core.match(/^Role:\s*(.+)$/)
  if (roleMatch) {
    const role = dictionaries[language].get(roleMatch[1]) ?? roleMatch[1]
    return language === 'bn' ? `${leading}ভূমিকা: ${role}${trailing}` : `${leading}Role: ${role}${trailing}`
  }
  const settingsMatch = core.match(/^(Worker|Safety Officer|Admin) Settings$/)
  if (settingsMatch) {
    const role = dictionaries[language].get(settingsMatch[1]) ?? settingsMatch[1]
    return language === 'bn' ? `${leading}${role} সেটিংস${trailing}` : `${leading}${role} Settings${trailing}`
  }
  const accountMatch = core.match(/^Create (worker|safety officer|admin) account$/i)
  if (accountMatch) {
    const rawRole = accountMatch[1].replace(/^./, (letter) => letter.toUpperCase())
    const role = dictionaries[language].get(rawRole) ?? rawRole
    return language === 'bn' ? `${leading}${role} অ্যাকাউন্ট তৈরি করুন${trailing}` : `${leading}Create ${role.toLowerCase()} account${trailing}`
  }
  return text
}

type I18nContextValue = {
  language: Language
  locale: string
  setLanguage: (language: Language) => void
  t: (text: string) => string
  formatDate: (value: Date | string) => string
  formatNumber: (value: number) => string
}

const I18nContext = createContext<I18nContextValue>({
  language: 'bn',
  locale: 'bn-BD',
  setLanguage: () => {},
  t: (text) => text,
  formatDate: (value) => String(value),
  formatNumber: (value) => String(value),
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'bn'
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'bn'
  })
  const locale = language === 'bn' ? 'bn-BD' : 'en-GB'

  const setLanguage = (next: Language) => {
    setLanguageState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
  }

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = 'ltr'
  }, [language])

  const value = useMemo<I18nContextValue>(() => ({
    language,
    locale,
    setLanguage,
    t: (text) => localizeText(text, language),
    formatDate: (input) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(typeof input === 'string' ? new Date(input) : input),
    formatNumber: (input) => new Intl.NumberFormat(locale).format(input),
  }), [language, locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}

const translatedProps = new Set(['aria-label', 'title', 'placeholder', 'label', 'description', 'explanation', 'scope', 'alt'])

function localizeNode(node: ReactNode, language: Language): ReactNode {
  if (typeof node === 'string') return localizeText(node, language)
  if (typeof node === 'number' || node == null || typeof node === 'boolean') return node
  if (Array.isArray(node)) return node.map((child) => localizeNode(child, language))
  if (!isValidElement(node)) return node

  const element = node as ReactElement<Record<string, unknown>>
  if (element.props['data-i18n-skip'] || element.props['data-no-translate']) return element

  const nextProps: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(element.props)) {
    if (translatedProps.has(key) && typeof value === 'string') nextProps[key] = localizeText(value, language)
  }
  if ('children' in element.props) {
    nextProps.children = Children.map(element.props.children as ReactNode, (child) => localizeNode(child, language))
  }
  return cloneElement(element, nextProps)
}

export function Localized({ children }: { children: ReactNode }) {
  const { language } = useI18n()
  return <>{localizeNode(children, language)}</>
}

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useI18n()
  return (
    <div className={`language-toggle ${compact ? 'language-toggle-compact' : ''}`} role="group" aria-label={language === 'bn' ? 'ভাষা নির্বাচন' : 'Select language'}>
      <button type="button" aria-pressed={language === 'bn'} onClick={() => setLanguage('bn')}>বাংলা</button>
      <span aria-hidden="true">|</span>
      <button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
    </div>
  )
}
