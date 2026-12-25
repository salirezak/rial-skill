# Rial

An AI skill and its supporting pipeline for tracking Iranian bank transactions. Incoming bank SMS messages are forwarded from a phone to a Google Sheet via Google Apps Script, allowing an AI assistant to read, analyze, and work with the transaction history.

## Overview

The project consists of three main parts:

1. **Google Sheet & Apps Script** — Receives forwarded SMS messages through a Web App (`doPost`), validates the request token, parses bank-specific details, and appends structured rows to the `Records` sheet.
2. **SMS Forwarder** — Runs on an Android phone and forwards matching bank SMS messages as a `POST` request to the deployed Apps Script Web App URL.
3. **AI Skill** — A `SKILL.md` file that gives an AI assistant the ability to access and analyze bank transactions.

## Supported Banks

| Bank | Sender | Normalized Name |
| :--- | :--- | :--- |
| Bank Shahr | `Bank Shahr` | `Shahr` |
| Tejarat Bank | `TejaratBank` | `Tejarat` |
| Bank Mellat | `Bank Mellat` | `Mellat` |
| Bank Melli | `700717` | `Melli` |

Messages from other senders are still recorded with the raw sender name and `-` for unparsed fields.

## Setup

### 1. Google Sheet & Apps Script

1. Create or open a Google Sheet and go to **Extensions → Apps Script**.
2. Add the script files from `apps_script/` (`Code.js`, `Parsers.js`, `Utils.js`, and optionally `Tests.js`) to the project.
3. Set the timezone to `(GMT+03:30) Tehran` in the Google Sheet (**File → Settings → General → Time zone**).
4. Set the timezone to `(GMT+03:30) Tehran` in Apps Script (**Project Settings → Time zone**).
5. In **Project Settings → Script Properties**, add `SECRET_TOKEN` with a secret string value.
6. Verify `CURRENT_JALALI_YEAR` in `Parsers.js` inside Apps Script (currently `'1405'`).
7. Click **Deploy → New deployment**, choose **Web app**, and set access to `Anyone`. Copy the deployed Web App URL.

> **Note:** After any code change, publish a new version via **Deploy → Manage deployments → Edit → Version: New version**.

### 2. SMS Forwarder

1. Install **SMS Forwarder** from [Google Play](https://play.google.com/store/apps/details?id=com.frzinapps.smsforward).
2. Under **Which one to forward?**, select **Incoming SMS**.
3. Under **Where to send?**, set:
   - **Recipient:** `URL`
   - **URL:** the Web App URL copied from step 7 of **Google Sheet & Apps Script**
   - Select **`POST`** (instead of `GET`)
   - **Key:** `content`
4. Under **What message to send?**, set:
   - **Allow messages containing the following words (OTP, Pin, Password, Bank):** On
   - **Forward all messages:** Off
   - Enable **Ignore case sensitive**
   - **From Who:**
     - If the sender is `Bank Shahr`, it will be sent.
     - If the sender is `700717`, it will be sent.
     - If the sender is `TejaratBank`, it will be sent.
     - If the sender is `Bank Mellat`, it will be sent.
   - **Rule for Text:**
     - If the message content has `واریز` and does not have `رمز`, it will be sent.
     - If the message content has `برداشت` and does not have `رمز`, it will be sent.
     - If the message content has `انتقال` and does not have `رمز`, it will be sent.
     - If the message content has `خرید` and does not have `رمز`, it will be sent.
5. Under **Change the content (Message Template)**, use:
   ```json
   {
     "token": "<YOUR_SECRET_TOKEN>",
     "sender": "%pni%",
     "message": "%mb%",
     "time": "%rt%"
   }
   ```
6. *(Optional)* Under **More Settings**, enable **Show results** and **Show result notification** for easier debugging.

> **Note:** `%rt%` uses the phone's local timezone. Set the phone to `Asia/Tehran` so `Received Time` aligns with bank SMS times.

### 3. AI Skill

Add `SKILL.md` to an AI assistant with access to the Google Sheet so it can be invoked through chat to read and analyze the `Records` sheet.

## License

This project is licensed under the [GNU Affero General Public License v3.0](https://github.com/salirezak/rial-skill/blob/master/LICENSE).

---

*Built with AI assistance.*
