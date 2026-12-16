# Kudos London | Demo video production brief

Produce four short films and a 1:44 presentation cut from the working prototype. The audience is watching a class presentation, possibly from the back row with the sound off. By the end they should know why Sofia chose Friday’s run, what a waitlist means and how she can meet someone who isn’t racing.

Start with Sofia’s problem. End on a name, a place and a time. The clearest proof of the idea is a marathon visitor making Sunday plans with a London HYROX athlete.

## Before recording

1. Read [CLAUDE.md](../../CLAUDE.md), the [product story](../product/brief.md), [voice](../brand/voice.md) and [screen rules](../brand/in-use.md). This shot list was checked against revision `e9c22bc`. Record the current revision in the handoff. Follow the running app if labels have changed.
2. Run `npm ci` on a fresh checkout, then `npm test`, `npm run build` and `npm run preview -- --host 127.0.0.1`. Use the printed URL. The standalone HTML strips the web font links. Use the served production build for filming.
3. Capture the real app in isolated browser contexts at 390 × 844 CSS pixels, device scale 3, light theme, London time and British English. Check the source frame is 1170 × 2532, including when using a recorder that defaults to a smaller viewport. Wait for Newsreader regular and italic, Archivo, and the lane mark. Check the actual loaded faces before the first take.
4. Start each setup in a fresh context. Alternatively open `/?reset=1` before the hash in a dedicated capture session. Never reset the presenter’s live tab. Use **Get started**, choose the race, then the neighbourhood, leave the suggested preferences intact and choose **Show my weekend**. Do this off camera unless a shot specifies otherwise.
5. Record each action with 2 seconds of spare footage on each side. Preserve the real sheet motion, saving delay and confirmation line. Wait for visible state changes, never force a result with injected state or a reconstructed screen. If a step fails, stop that take and report the exact screen.

## Picture and sound

- Deliver a 1920 × 1080 landscape presentation. Put the real app on the right, the editorial line on the left. Use the bone ground, ink type and one hairline from the [brand system](../brand/README.md). Keep the small label **Kudos / London prototype** visible. Reserve blue for the app’s action.
- Start each story on a recognisable screen. Keep the full viewport about 920 output pixels high for orientation. Cut to a straight crop of the relevant area for reading. A 900-pixel-wide crop of the full phone width makes a 14 CSS pixel line about 32 pixels high. Keep the action and its outcome in the same position across the cut. Never stretch a screen.
- Set the editorial line in Newsreader, 64–76 output pixels, at most 3 lines. Use Archivo at 28–32 pixels for the location, time and disclosure. Keep text inside a 96-pixel horizontal and 60-pixel vertical margin. Use the lines below verbatim unless the recorded state changes. Leave the rail quiet when the UI says enough.
- Show taps with a thin, brief ink ring at actual touch-down. Fade it within 6 frames at 30 fps. No persistent cursor. Cut on action, keep native transitions, and give each important result at least 2 seconds after motion settles. Use a single deliberate scroll when needed.
- Deliver silent films for live narration. No synthetic voice, stock soundtrack, whooshes, floating devices, generated people, photo frames, animated slogans or fabricated notifications. Never cover app copy with captions. The first frame should already show the product.

## Edit decision list

Times are local to each clip, in seconds. The left column is inclusive at the start and exclusive at the end. Keep the actions in order. The master uses straight cuts, with no interstitials or extra title cards.

### 01 · London Marathon | 26 seconds | Master 00:00–00:26

**Setup** — London Marathon, Marylebone, easy pace 6:15/km. Start at Weekend. No saved plans.

| Seconds | Picture and action | Editorial line |
|---|---|---|
| 00–04 | Hold London Marathon and the athlete crowd. Tap **Review**. | Sofia came to London on her own. |
| 04–10 | Crop to the shakeout sheet. Hold Friday 07:30–08:15, Hanover Gate and the 10-minute walk. | She can run before bib pickup. |
| 10–15 | Show 8 going, 4 arriving solo. Tap **Save my spot**. Hold **Confirmed**. | 4 others are arriving solo. |
| 15–21 | Tap **Next plan**. Show Sunday coffee at 15:30. Tap **Save my spot** and hold its confirmation. | After the finish, coffee. |
| 21–26 | Tap **Next plan**. Hold Saturday’s pasta night, then cut back to Weekend with both saved rows in view. | Both plans are saved. |

Check the itinerary shows Friday’s shakeout and Sunday coffee. Pasta is a suggestion. Do not save it. Keep this session for clip 04.

### 02 · HYROX London | 30 seconds | Master 00:26–00:56

**Setup** — HYROX London, Shoreditch. The primer and recovery are a 10-minute walk away. Start at Weekend with 2 plans and 1 waitlist.

| Seconds | Picture and action | Editorial line |
|---|---|---|
| 00–05 | Establish HYROX London, then tap **Review**. | Shoreditch · HYROX London |
| 05–11 | Hold Friday’s light primer at Ironworks, 17:00–17:45. Tap **Save my spot**. Let **Confirmed** settle. | A light session before race day. |
| 11–16 | Tap **Next plan**. Frame Sunday recovery, **Full** and 7 going. | Recovery is full. |
| 16–21 | Tap **Join the waitlist**. Hold **Waitlist** and the explanation below it. | A place on the list. No reserved spot. |
| 21–26 | Tap **Details**, then **Leave waitlist**. Pause on the confirmation choice and tap **Yes, leave waitlist**. | Plans change. |
| 26–30 | Hold **You left the waitlist**. Return to Weekend and frame the confirmed primer. | Friday’s session is still booked. |

The recovery count stays at 7. If the primer is missing, check the neighbourhood before changing anything else.

### 03 · A later finish | 20 seconds | Master 00:56–01:16

**Setup** — New HYROX London session, Marylebone. Keep the default 09:00–11:00 wave. Do not save coffee. Marylebone puts Hanover Coffee within the walking limit. Shoreditch does not.

| Seconds | Picture and action | Editorial line |
|---|---|---|
| 00–05 | Open **Review** on the coffee suggestion. Hold Saturday 14:00 at Hanover Coffee. | Marylebone · Coffee at 14:00 |
| 05–10 | Close the sheet. Tap **Edit wave times**. Hold the original values, then change **Expected finish** to **16:30** in London time. | What if the finish moves to 16:30? |
| 10–14 | Tap **Save times**. Keep the updated time and **No new plans fit right now** readable together. | Coffee drops out of the suggestions. |
| 14–20 | Tap **Explore**. Frame **Time clash**, open coffee and hold the overlap warning where the booking button usually appears. | The event is still listed. |

Keep the time edit visible. Cut around OS picker chrome if necessary. The finish is a demo input, not a prediction. No reservation has been cancelled.

### 04 · Coffee with James | 28 seconds | Master 01:16–01:44

**Setup** — Return to clip 01’s marathon session. If recording separately, save the shakeout and Sunday coffee through the UI first. Check the profile says **Your spot is saved**. Start on Weekend with the London Marathon heading visible.

| Seconds | Picture and action | Editorial line |
|---|---|---|
| 00–05 | Hold Priya, James and Amara on the track. Tap James, labelled **HYROX · Local**. | Back to Sofia’s marathon weekend. |
| 05–11 | Crop to James Chen’s London location, 3 HYROX finishes and his line about cheering. | James lives here. He’s cheering on Sunday. |
| 11–16 | Reveal Hanover Coffee, Sunday 15:30. Tap **Invite James to coffee** and hold the sent state. | Sofia asks him to join her. |
| 16–22 | Hold **Demo · Reply as James** before tapping **Accept**. Keep the simulated reply label visible. | Demo · James accepts |
| 22–28 | Close the sheet. Frame **Coffee with James**, **Accepted** and Sunday’s time on Weekend. Hold the last 3 seconds still. | Sunday, 15:30. Hanover Coffee. |

The invitation and Sofia’s café RSVP are separate. The reply is played in the same browser. Show no chat, real delivery, attendance or retention claim.

## Delivery and review

Keep all outputs under `artifacts/demo-videos/`, outside `dist/` because Vite replaces that directory. Keep raw takes and the editable timeline in `source/`. Deliver these files in `exports/`:

| Filename | Duration | Frames at 30 fps |
|---|---:|---:|
| `01-marathon.mp4` | 00:26 | 780 |
| `02-hyrox.mp4` | 00:30 | 900 |
| `03-later-finish.mp4` | 00:20 | 600 |
| `04-coffee-with-james.mp4` | 00:28 | 840 |
| `Kudos-London.mp4` | 01:44 | 3,120 |

Export H.264 High, progressive, square pixels, constant 30 fps, yuv420p, Rec. 709, CRF 16–18 or equivalent, fast start. Work from original takes for every export. Do not transcode an already compressed chapter into the master.

- [ ] Check every chapter at 100% and the master at half size, muted. A first-time viewer should be able to read each decision and its result without pausing. If a key word is small, recut closer.
- [ ] Verify continuity at 00:26, 00:56 and 01:16. Each new race or neighbourhood must be clear. Confirm there are no flash frames, accidental taps, toolbars, demo menus, missing fonts or clipped buttons.
- [ ] Compare the five files against the frame counts above with `ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=codec_name,width,height,pix_fmt,avg_frame_rate,nb_read_frames FILE.mp4`. Decode each with `ffmpeg -v error -xerror -i FILE.mp4 -f null -`.
- [ ] Play the master from the actual presentation computer if available. Report any untested playback environment. Deliver local links, the source revision and a short QA note. Keep publication and upload separate from production.
