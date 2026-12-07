# Coach voice with ElevenLabs voice cloning

This guide shows how to give the coach **your own voice**. You clone your voice once at ElevenLabs (online), let the app generate the coach's sentences, and from then on the app plays them from a local cache, **offline**.

> **Important**
> - Only clone **your own voice**, or the voice of someone who has clearly agreed. Do not clone real streamers, players or other people without their permission, and follow the [ElevenLabs terms](https://elevenlabs.io/terms).
> - The integration was tested only against a mocked API, not against the real ElevenLabs service. If something differs, please open an issue.
> - Menu names at ElevenLabs change from time to time. Look for the closest match.

## What you need
- An ElevenLabs account. Instant voice cloning and API use normally need a paid plan. Check the current plans and character quota on their pricing page.
- A quiet room and a microphone, or an existing clean recording of your voice.
- Königsweg (any option from the main [README](../README.md)).

## Step 1: Clone your voice
1. Sign in at [elevenlabs.io](https://elevenlabs.io).
2. Open **Voices**, then add a new voice and choose **Instant Voice Clone**.
3. Upload one or more clean recordings of your voice, or record in the browser. A few minutes of clear speech with no background noise, music or other speakers works best. Speak the way you want the coach to sound (energetic for the hype coach, calm for the warm coach).
4. Confirm that you have the right to use this voice, give it a name such as "Koenigsweg Coach", and save it.
5. Listen to a test sentence in the ElevenLabs editor. If it sounds flat or noisy, record again with better audio.

## Step 2: Get the Voice ID and an API key
- **Voice ID:** in **Voices** (My Voices), open the menu of your cloned voice and choose **Copy Voice ID**. It is a string of about 20 letters and digits.
- **API key:** open your profile, go to **API Keys** (sometimes under **Developers**), create a key, and copy it right away because it is usually shown only once. If you can restrict permissions, allow **Text to Speech**.

Keep the key private. Never commit it to a repository or post it anywhere.

## Step 3: Set it up in the app
1. Open **Settings → Coach → Coach voice**.
2. Under **Speech output (reads all coach texts aloud)** choose **ElevenLabs (online, your voice)**.
3. Paste the **API key** and the **Voice ID**.
4. Pick a **Model**. `eleven_multilingual_v2` is the default and supports German and English.
5. Pick an **Expression**: calm, natural (recommended) or lively. This controls stability and style of the voice. It applies to sentences you generate afterwards.
6. Click **▶ Test voice**. If you hear your voice, the connection works. If not, the reason is shown below the button.

The key is stored locally in the app settings (browser storage), not encrypted. Do not use the app on a shared computer with your key saved.

## Step 4: Make it work offline
Everything the app generates is stored on your computer. There are two packs.

**Sentence pack** (the coach's fixed lines)
1. Choose your coach personality and coach language first, because the pack is made for that combination.
2. Click **⬇ Create voice pack** (in the box "Offline voice pack"). This creates about 100 sentences (about 2,250 characters for the hype coach in English), including all openers and endings the coach combines.
3. Wait for "Done". Sentences that already exist are skipped, so you can run it again after changing something.

**Word pack** (so the coach can say moves, numbers and names)
Texts like "Knight takes bishop on f3" cannot be generated in advance as whole sentences. The word pack stores single words in your voice, and the app builds such sentences from them when it is offline.
1. In the **Word pack** box choose a scope:
   - **Basic**: moves, numbers, messages and interface text. About 850–1,400 words, about 4,400–9,000 characters (the humorous coach is the largest).
   - **Everything**: also opening names, move comments, all coaches and all bot names. About 5,600–6,700 words, about 35,000–58,000 characters (check your ElevenLabs quota first). Choose this one if you want the coach to be able to say everything offline.
2. Click **⬇ Create word pack**. Start with Basic.

Both packs use your ElevenLabs character quota. The numbers shown in the app are the ones to trust.

### How the app speaks, in order
1. A stored sentence in your voice (best quality).
2. If it is not stored and you are online: the app generates the sentence, stores it, and plays it.
3. If you are offline: the app builds the sentence from stored words (a bit choppier).
4. If a word is missing: by default (setting **Never use the Windows voice**) the app skips only that word and still plays the rest in your voice. If nothing of the sentence is stored, it stays silent and shows a hint. Turn the setting off if you prefer the Windows voice as a fallback.

## Optional: your own clips
Under **Settings → Coach → Coach voice → Own clips** you can record or upload audio for special moments: sacrifices per piece ("He sacrificed the rook!"), hung queen or rook, brilliant, great, mistake, blunder, miss, win, loss and draw. Clips have priority over the speech output and can be switched on and off separately ("Use own clips").

## Troubleshooting
| Message or problem | What to check |
|---|---|
| "API key invalid" (401) | Copy the key again. Make sure it has Text to Speech permission. |
| "Limit reached" (429) | Too many requests at once. Wait a minute and run the pack again. Done sentences are kept. |
| "Quota used up" (402) | Your character quota is empty. Check your ElevenLabs plan. |
| "Offline" | There is no internet. Stored sentences and words still play. |
| Error without a clear reason | Some setups block requests from local files. Try the desktop app (`npm start`) instead of opening the HTML file, or the other way around, and open an issue with the message you see. |
| Voice sounds different from sentence to sentence | Raise **Expression** to calm, or re-record your clone with steadier audio. Already stored sentences keep their old sound. |
| You want to start over | In the pack box use the delete button to clear stored sentences and words, then generate again. |

## Privacy
- Text is sent to ElevenLabs only while you generate sentences or words, or when you play a sentence that is not stored yet while online.
- Generated audio, your clips and your settings stay on your computer.
