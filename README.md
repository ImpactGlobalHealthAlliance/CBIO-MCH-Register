# CBIO+ MCH Register

A maternal and child health home visit register for Community Health Workers (CHWs) and Care Group Volunteers (CGVs) in CBIO+ programs. Kenya is the first country configuration.

**Example work plans (Gantt charts):** https://tdavismph.github.io/CBIO-MCH-Register/docs/example-workplan.html (2.4K HHs, $104K; source `docs/example-workplan.html`) and https://tdavismph.github.io/CBIO-MCH-Register/docs/example-workplan-1200hh-50k.html (1.2K HHs, $50K). The smaller one is the larger one with the sizes and staffing changed, so make schedule changes in both. Each matches a sample budget kept with the CBIO+ Project Budget Calculator. An interactive 24-month schedule for an example CBIO+ maternal and child health project that uses this Register, shown as Month 1 to Month 24, with bars coloured by cadre and an "i" on each row for details. Edit this file to change it; the link always shows the current version.

**Service worker fix (sw.js, no new build number):** the service worker now handles only the app's own page. Before, opening another page at this address while online stored that page as the app's offline `index.html`.

**Status: pilot build 0.57.** New in 0.57 (no server change): **four additions to a child's visit**, from a comparison with the 12-month home visit questionnaire of the Meaningful app. Code in `src/visitq.js`; the lists `DEHY` and `FG` and the question rows are in index.html beside `QS`.

- **Is the mother pregnant again?** (`c_preg`: Yes, No, Not sure.) Asked at child visits from the 14-week stage, by volunteers and CHWs, with the line "Ask her in private." It is left out when the mother already has an active pregnancy on the Register, when it was answered for her within 25 days (`PREGGAP`, so two of her children visited the same week are asked once), and when the child has no mother linked (`c.mId`). **Yes** does not open a form at once: after the visit is saved, the child's record shows a yellow box with **Register her pregnancy**, and the child's Due list card carries the label "Mother says she is pregnant: register the pregnancy" with that button, for up to 120 days (`PREGKEEP`) or until the pregnancy is registered or a later answer is No. The registration form opens with her name and age filled in. The new pregnancy is a **new woman record linked to her earlier one by `prev`** (`wRoot`, `sameW`), so her children keep their mother; registering a woman of the same name in the same household by the ordinary route makes the same link (`wEarlier`). **Not sure** shows advice to have a pregnancy test at the health facility and is asked again at the next visit. The History on the child's record shows "Mother says she is pregnant again".
- **Swelling of both feet: how to test.** Under Child danger signs a line reads "Swelling of both feet: press a thumb on the top of each foot for three seconds. Tick it if a dent stays on both feet." (`QHINT`). The danger sign itself is unchanged.
- **Signs of dehydration** (`c_dehy`: Sunken eyes, Skin pinch goes back slowly), shown only when Diarrhoea is ticked under "Is the child ill today?", with a line on how to check each. It is on every child visit, the sick child check and the CHW's follow-up visit. **Either sign counts as a danger sign** (`DEHYMIN=1`; IMCI classifies dehydration on two signs, and setting `DEHYMIN=2` follows IMCI): the visit makes a referral with the reason "Signs of dehydration", and the form says to give ORS in small sips now and on the way to the health facility. Reports count these visits among "Visits where a danger sign was found".
- **Food groups ticked one by one.** The child's question from 9 months (`c_mdd`) was a number set with plus and minus. It now lists the eight food groups of the WHO and UNICEF indicator with examples (`FG`), the worker ticks each group eaten yesterday (kept in `c_fg`), and the Register keeps the count in `c_mdd`, so indicators, reports and the counselling page rule are unchanged. A label shows "N of 8 food groups" with "Five or more: enough variety" or "Fewer than five: counsel on variety". The arm measurement follow-up visit uses the same list. The pregnant woman's food group count and the KPC survey question are unchanged.
- **A volunteer's own check** asks "Am I pregnant again?" without the privacy line, and her newly registered pregnancy counts as her own record (`selfOwner` follows `prev`).
- **Example data** is unchanged from 0.56: the new questions are not filled by the generator (`NEWQ`), and past visits keep their food group count without ticks.
- **Kiswahili (draft, not yet reviewed)** for every new line. Krio has none: those lines appear in English.
- **User manual** brought up to 0.57: new section 4.11, notes in 4.2, 4.9 and 5.2, two new problems and solutions, and all screenshots retaken.

Earlier: **pilot build 0.56.** New in 0.56 (no server change): **a volunteer's own check.**

- A Care Group Volunteer is one of the women of her Neighbor Group, and her own household is one of those she visits. The Register already knew which woman she is (`PLAN.g[].pid`, set when the volunteer is recorded on the map). For **her own record while she is pregnant, and her own children under 24 months** (`c.mId`), the monthly home visit is now **My own check** (`src/self.js`).
- **The form** asks the same questions, worded in the first person (`SELFQ`), and stores the answers under the same question ids. Left out: the consent card, the messages question, the location question and stamp, the project survey question, and the counselling pages. **One thing I will do this month** is one optional line, kept as `v.commit` and shown back at her next own check. The visit is an ordinary visit record with `self:1`.
- **A danger sign** works as at any visit: a referral is made and the CHW is asked to visit. The wording tells her to go to the health facility now. **Ask my CHW to visit me** replaces Ask for CHW support. A sick child check of her own child is also saved with `self:1` and no location record.
- **The CHW is the second pair of eyes.** Her ten scheduled visits are unchanged. The card **Volunteers' own checks** on her QIVC tab lists each volunteer who has a pregnancy or a child under two of her own, with the last check and labels: Own check late (more than 14 days past its date, `SELFLATE`), Danger sign at her own check, She asked for a visit, Low MUAC measured by herself, Referral not yet completed. The same card, with flagged rows only, is on her Due list under the supervision visits. On the record she sees the label A volunteer's own record, and History marks each own check.
- **Reports:** a row "of these, volunteers' own checks" under Care Group Volunteer home visits; a table Volunteers' own checks in section 4; and the note under Coverage and practices says how many own checks are included. An own check counts as a volunteer home visit and its answers count in the practices (also on My results, which says how many). It has no location record, so it is not in "Where visits were recorded".
- **Also:** the Due list button on her own card never offers Text or call (she would be messaging herself); the group session form names her own household; the pulse survey question is not asked at an own check; the form for recording a volunteer says what happens for her own household.
- **Example data:** each example volunteer is now one of the women of her own households (`exSelf()`; the woman takes the volunteer's name), and her past monthly visits to herself and her own children are marked as own checks, with their location records removed (`exSelfLoc()`). 96 of 96 Kenya example volunteers are linked; 91 have a pregnancy or a child under two of their own.
- **Kiswahili (draft, not yet reviewed)** for every new line a volunteer or CHW sees. Krio has none: those lines appear in English.
- **Not changed:** the Contact page still lists her own household; the referral follow-up form is the same for her own referral; a volunteer whose group has no volunteer recorded on the map has no link, so her own record is visited like any other.
- **User manual** brought up to 0.56: sections 4.10 (My own check) and 5.9 (Your volunteers' own checks), and one new problem and solution. The other screenshots are those of build 0.55.

Earlier: **pilot build 0.55.** New in 0.55 (no server change):

- **Refer to health facility** on a person's record now asks the reason first (the danger signs for that person, or another reason that is written) and makes the referral only on Save the referral. One touch used to make a referral with no reason. A person with an open referral is not referred a second time.
- **Confirm arrival at facility** can be taken back with Undo: not arrived yet on the same card.
- **Kiswahili (draft, not yet reviewed)** for the Contact page (options, notes, call scripts), the phone and message questions read to the mother, the Meetings and Group session pages, the reminders above the Due list, the CHW's supervision list and the referral form: about 215 lines. Lines with a value in them are now written with tf("... {0} ...", value) so that a Translator can move the value within the sentence. The texts sent to a volunteer from the CHW's Contact page are still composed in English.
- **User manual** (docs/CBIO_MCH_Register_User_Manual.pdf) brought up to 0.55: the next step on each Due list card, the focused follow-up visits, number boxes, the stopwatch, a person's record (RHV and History), referring with a reason, the facility's Patients page, and three new problems and solutions.

Earlier, in 0.54 (from a pass through every role, tab and button):

- **Number boxes.** Every field that expects a number has a minus and a plus button and a range (NUMSPEC in index.html). Small counts (antenatal contacts, month of the first contact, tetanus doses, food groups, and the census counts of women, births, stillbirths and maternal deaths) use the buttons only, so no keyboard opens. Measurements (MUAC, blood pressure, weight, temperature, breaths, ages, birth weight, people in the household) can also be typed; a value outside the range, or not a number, is removed and the range is shown. Minus at the lowest value empties the box. A breath count under 10 or over 120 from the counter is not kept.
- **A person's record.** The visit table is now headed RHV (Routine Home Visits) with an information button, column headings (CHW visit, Due date, Status), and the status in words: Done with the date, Missed, Overdue, Due now, Not yet due. In History, a volunteer's visit reads "Monthly visit", a CHW's scheduled visit is marked RHV, and a referral reads "Referral made" with its status.
- **Fixed.** Facility staff and Supervisors were sent back to their first page when they touched Change on the phone card (the phone page was missing from their list of pages); its Back link went to the Register, which they do not have. The Administrator's "Choose a new map area" kept every tab on the map chooser until Cancel. Save did nothing, without a message, on an empty Add pregnant woman, Add child, Add household, Add a CHW, Add a Care Group Volunteer and Add a language. Record birth saved unanswered questions as a girl, born in a health facility, with every newborn practice No; it now names what is not yet answered. A counter-referral could be saved with no diagnosis or treatment. An expected date of delivery is checked (within the next 10 months, or not more than 6 weeks ago).
- **Register to map and back.** Map on a household card opens the map with a Back to the list button, which returns to the same place in the list.
- **Example data.** A referral is now made and followed up by the household's own CHW (it was always the first CHW).

Earlier, in 0.53.1: a button that cannot be used now looks greyed out. On the Contact page, Text was already switched off when a family had declined messages, but it looked like an ordinary button.

Earlier, in 0.53 (no server change): facility staff have a Patients page listing the pregnant women and children under five in their area (those with an open referral first), searchable by name, village, CGV, CHW or phone, with filters for pregnant women, children under 24 months and open referrals. A name opens the person's record, read only for facility staff. Every record (except a volunteer's) now ends with a History table: each home visit by the CGV and the CHW, newest first, with who made it and what was found (danger signs, illness that day, low MUAC, blood pressure, why a child has no vaccine and what was agreed, progress after a referral, a request for CHW support), and each referral with its status and diagnosis. The breath counter shows an analogue stopwatch in the tap button, with a shaded sector for the time gone. Reminder flags (vaccine overdue, antenatal care, tetanus, birth plan) now rest 14 days after a text or call instead of 7, so a family gets at most two reminders a month. Kiswahili for the new text is a draft.

Earlier: **Status: pilot build 0.52.** New in 0.52 (no server change): one clear next step on each Due list card. The card's blue button is the usual step for its flags, so a worker need not work it out: a child with no vaccine yet gets "Visit: find out why no vaccines yet" first; then a scheduled visit ("Start visit: Newborn day 7"); then, for urgent flags, "Follow up the referral", "Follow-up visit after referral", "Follow-up visit: the volunteer asked", "Follow-up visit: recheck blood pressure", "Follow-up visit: small baby" or "Follow-up visit: arm measurement"; and for reminders (vaccines due, antenatal care, tetanus vaccine, birth plan, baby not yet recorded as born) "Text or call", which opens the Contact page with the message ready in her language. A family with no phone gets "See record" and a note to remind her at the next visit. The person's name on the card opens the record. The focused follow-up visits are new slots (FB, FZ, FS, FM, FRW, FRC) that ask only what matters: blood pressure and danger signs, with whether she went to the facility; for a zero-dose child, the vaccines on the card, why there are none yet (card lost, never taken, family opposed, too far, time or cost, the child was ill, another reason), what was agreed, and advice for each reason on the form; weight, warmth and breastfeeding for a small baby; MUAC and food groups; and after a referral, whether the child or woman is better, the same or worse (worse is a danger sign) and whether the treatment is being taken. A flag rests once its step is done: 7 days after a follow-up visit for blood pressure, 30 for zero-dose, 14 for MUAC, 4 for a small baby, and 7 days after a text or call (kept on the tablet; 14 days from 0.53). Contact gains a tetanus reminder. Also: the vaccine question shows a sentence instead of a lone tick when nothing is due, and the counselling page no longer jumps to the top when an answer is tapped (pictures keep their height while loading, and the place on the page is held again after layout). Kiswahili for the new text is a draft.

Earlier: **Status: pilot build 0.51.2.** New in 0.51.2 (no server change): on the Contact page a text to a family is written in the language she chose for calls and messages. Each message is now a fixed template with slots for names, dates and vaccines, translated whole (`CTMSG` in `src/contact.js`). Kiswahili is built in, as a draft for review by a Kiswahili speaker; "Show in English" lets the worker check the meaning. For a language with no translation yet (Ekegusii, for example), the message stays in English and a note asks the worker to change it into her language before sending, or to call. Call scripts stay in the worker's own language.

Earlier: **Status: pilot build 0.51.1.** Fix in 0.51.1 (no server change): the Contact tab now opens the Contact page for facility staff and Supervisors; before, it sent them back to Referrals or the Due list.

Earlier: **Status: pilot build 0.51.** New in 0.51 (no server change): population regularly served, from the IGHA Evaluation Framework. Indicators, Reports (section 2) and the IGHA Countries view have a group "Population served" with three lines for the 6 months to date (in Reports, to the end of the period): caregivers seen at a home visit, a group session or a clinic visit (pregnant women and mothers of children under 24 months; a home visit to her child counts, and her household's attendance at a volunteer's group session counts); children under 24 months seen; and, separately, children aged 24 to 59 months seen, which is expected to be lower because routine visits stop at 24 months (the denominator includes children of that age listed at the census). A clinic visit is known from a referral (arrival or counter-referral recorded; the counter-referral now stores its date as `cd`) or from vaccines newly recorded from the card. A line under the coverage table splits caregivers and children by how they were seen. Drawn from records, not from caregiver report.

Earlier: **Status: pilot build 0.50.** New in 0.50 (no server change): the sick child today. Child visits (CHW and volunteer, including the CHW's follow-up visit) ask "Is the child ill today?" (diarrhoea, cough or difficult breathing, fever). For a cough the worker counts breaths for one full minute with the breath counter, which now works for any question and shows the result against the WHO cut-off for the child's age (60 a minute under 2 months, 50 from 2 to 11 months, 40 from 12 to 59 months); fast breathing is a danger sign, so the visit saves at once with an urgent referral. A box on the form gives the advice for each illness. A new Settings switch, "CHWs treat sick children" (community case management), is off by default: then diarrhoea today adds a referral for zinc, and fever in a malaria area a referral for a malaria test the same day, and the CHW's "Treatment given" question is hidden. Every home visit asks whether any other child under five in the household is ill today. The household's page lists its children under five, with a "Sick child check" for each: enrolled children, children aged 24 to 59 months listed at the census, or another child aged 2 to 4 added by name and date of birth. A sick child check asks about illness today and danger signs and counts breaths; it is not a home visit, does not move the volunteer's monthly schedule, and offers only the pages for the illness. Children added for a check carry `sib: 1`, are not enrolled, and are left out of indicators, the model, the mortality figures and the KPC sampling frame, though their referrals appear on the Due list. Counselling pages for diarrhoea, cough and fever open when the child is ill today. A new counselling page, "Fathers at antenatal care and vaccinations" (30 pages now), opens when the partner did not go to antenatal care or a vaccination visit and is offered ahead in early pregnancy and before the first vaccinations; its picture was drawn for this Register in the same style as the others. Kiswahili for the new text is a draft for review. The user manual (`docs/CBIO_MCH_Register_User_Manual.pdf`) is updated to build 0.50, with a new section 4.9 and new figures; `docs/make_shots.py` takes the new screenshots.

Earlier: **Status: pilot build 0.49.** New in 0.49 (no server change): project costs and lives saved measured from vital events. On the Model tab the Administrator enters the project start date (empty means the date of the first registration) and the direct costs of each project year (this replaces the single "programme cost so far" figure). Each year's cost is spread evenly over its 12 months. The Overview, Reports (section 1, all areas) and the IGHA Countries view show, from month 12, the cost for each life saved and for each DALY averted (3% discount), to date and marked provisional until month 24; from month 24, the same figures for the last 12 months (lives saved from the child-time observed in those months); and the cost per beneficiary over the last 12 months (each woman and child seen at a home visit counted once). A second card shows lives saved measured from deaths recorded: deaths expected at baseline mortality, for the time each child on the Register has been followed (0 to 59 months), minus deaths recorded, with a 95% interval for chance in the number of deaths (Byar's approximation to the Poisson interval). It is shown from month 12. When fewer than half the expected deaths have been recorded, a warning says that deaths are probably being missed, since each missed death counts as a life saved. The example programmes carry example costs.

Earlier: **Status: pilot build 0.48.** New in 0.48 (no server change): indicators from the IGHA Evaluation Framework (27 May 2026). Pregnancy visits ask, once, the month of pregnancy at the first antenatal contact (from the card), and at each pregnancy visit whether her husband or partner went with her to at least one antenatal contact (Yes, No, She has no partner); both are copied to the child's record at birth. Child visits from 9 months ask whether the father or the mother's partner went to at least one vaccination visit. When pentavalent 1 or 3 is ticked for a child aged 12 months or more, the worker records from the card whether it was given before the first birthday. When a child had diarrhoea, cough with fast or difficult breathing, or fever in the last 2 weeks, the visit asks whether advice or treatment was sought for each illness, and for diarrhoea whether the CHW or a volunteer counselled the family on ORS and zinc. New lines in Indicators, Reports (section 2), the IGHA Countries view and the KPC report: first antenatal contact in months 1 to 3; partner at antenatal care; pentavalent 1 and 3 before the first birthday (12 to 23 months); partner at a vaccination visit (6 to 23 months); and advice or treatment sought for every illness the child had, counting counselling on ORS and zinc by the CHW or a volunteer as advice for diarrhoea, with a second line counting the CHW only. The KPC interview asks the same questions (eight new ones), and fever is now asked in every area, not only where malaria is endemic. The example data fills the new answers from random sequences of their own, so every earlier example record is unchanged. Kiswahili for the new questions is a draft for review.

Earlier: **Status: pilot build 0.47.** New in 0.47 (no server change): on every map, Care Group and Neighbor Group areas are trimmed to the boundary of the project area once it is closed, so an area drawn around households near the edge no longer reaches outside it.

Earlier: **Status: pilot build 0.46.** New in 0.46 (no server change): on the Group session page (volunteer) and the Meetings page (CHW), "Lesson or topic taught" is a pull-down list of the counselling pages, grouped as on the Counselling pages tab, with "Another topic" for anything else (a box appears to type it). A lesson must be chosen before the record is saved. The record keeps the page (`cp`) and its English title (`topic`); tables show the title in the language in use. Records made earlier keep their typed topic. The example meetings now carry a lesson, a new page each month.

Previously, new in 0.45 (no server change): a family that gave a number while the Contact page was off is asked about messages at the next home visit by the volunteer or CHW (not with a danger sign), on a short optional card that comes back until answered.

Previously, new in 0.44 (no server change): Settings → Phone numbers and contact, per programme, with two switches: "Ask for phone numbers" (off removes every phone question, the Phone and messages card, its report and the Contact page) and "Contact page (texts and calls)" (off removes the Contact tab, and the phone question then asks only for the number). The user manual (docs/CBIO_MCH_Register_User_Manual.pdf, version 0.44) has new sections 3.4 and 3.5 and the Settings and report entries. Training lessons 2.6e, E.5, 3.11 and 5.10 teach the new screens; `window.SMSSIM` keeps the practice copy from opening a messages or phone app.

Previously, new in 0.43: a Contact page (SQL: `server/update-0.43.sql`). A CGV, a CHW, a Supervisor or facility staff may text or call a mother or caregiver: choose her from a list (search by name, head of household or village), then an option that fits her current status (remind about a referral, ask if the referral was made, antenatal care, birth plan, has the baby been born, newborn check, vaccination due, arrange a home visit, missed group session, come to the facility, Other), then Text (the message written for her, her number filled in: review and Send in the messages app) or Call (a script and Call now). An answer to "did you go?" becomes a follow-up entry on the referral. The CHW also has a My volunteers section for her own CGVs (missed Care Group meeting, referral kept, referral not made, visit a household, next meeting, Other); a volunteer's number is kept on her worker record (`cbio_workers.phone`, set by the Administrator, the worker herself or her CHW). Nothing on the Due list prompts anyone to contact; other contacts are listed on the tablet only. The phone question also asks how she prefers to be contacted and in which language.

Previously, new in 0.42 (no server change): phone number and consent to messages. At the census, when the household agrees (Yes), the mother or main caregiver is asked, with permission, for a phone number and whose phone it is (her own, shared, no phone, prefers not to give one); then, as a separate question, whether she agrees to receive occasional messages from the project, and if so whether they may mention the pregnancy or the child's health or must stay general (others may read a shared phone). The same questions come at the first home visit of a household that agrees to visits or group sessions and has nothing on record. The number is kept as `hh.ph` ({st, n, d, by}, stored with the country code: Kenya +254, Ghana +233, Sierra Leone +232); the message answer is a consent line `{k:"msg", a, hl}` in `hh.con`. The household's record has a Phone and messages card (CGV, CHW, Supervisor, facility staff and Administrator may change it), and Reports has a Phone numbers and messages table. Nothing is sent yet. A household that declined or stopped visits keeps no number on a volunteer's or CHW's tablet (the server already sends them the name, place and consent lines only). `window.PHASK=false` turns the questions off for older training lessons. Kiswahili and Krio for the new wording are not yet drafted.

Previously, new in 0.41 (no server change): with the example data the Register no longer reads the tablet's real location, so no permission is asked and a learner far from the example households is not questioned at every visit; `window.LOCSIM` (metres) stands in for a reading far from the house, for training lesson 2.6e. "Where visits were recorded" on the Reports page shows one row for each Care Group for all areas and one for each worker for one area. The user manual (now for build 0.41) describes the feature in sections 4.8 and 8.2.

Earlier: **pilot build 0.40.** New in 0.40, **where visits are recorded** (`src/loc.js`, no server change): while a CHW or Care Group Volunteer has a visit form open the tablet reads its location, and the visit keeps the reading (`v.gps`), the distance from the household's census location and the times the form was opened and saved (`v.gl`). When Save is touched more than 100 m from the house (a setting; the accuracy of both readings is added first), the worker chooses: at the home, met elsewhere, entering a visit made earlier, or go back without saving. A danger sign is never held up. The Reports page (Supervisor and Administrator) and the CHW's My results page (for her volunteers) count visits by worker and list households for spot checks, including visits to three or more households saved from one place and forms open for under a minute. `v.gps` is left out of the de-identified export. Limits: a location can be faked on an Android device, and a worker at the house can still invent answers.

Earlier: **pilot build 0.39.** Builds 0.36 to 0.39: all 29 counselling pages have a picture drawn for this Register (0.36); consent recorded for each household at the census and before the first home visit, Stop visits and Resume visits, with records withheld from the volunteer and the CHW for a household that declined or stopped (0.37, **server: run `server/update-0.37.sql`**); the three census answers at the door and Kiswahili for the consent screens (0.38); Kiswahili for the text of all 29 counselling pages, shown by default as a draft not yet reviewed by a native speaker (0.39). The user manual was rewritten for build 0.39.

New in 0.35 (**server: run `server/update-0.35.sql`** in the Supabase SQL editor, after `update-0.34.sql`; until it is run, meetings stay on the tablet that recorded them):

- **Looking ahead in counselling.** Until now a counselling page opened only when an answer showed a problem (with three exceptions). Each page now also has one or more windows of the pregnancy or of the child's age (`CPFWD` in `src/pages.js`). Whoever visits inside a window, CHW or Care Group Volunteer, is offered the page, marked "Looking ahead"; once either has recorded it as counselled in that window it is not offered again. Examples: newborn care in the last eight weeks of pregnancy; family planning from 4 weeks to 6 months, in two windows; first foods, safe water and handwashing from 4.5 to 6 months; vitamin A and deworming before 12 and before 18 months. A visit still offers at most four pages. Pages opened by today's answers come first, ordered so that breastfeeding, first foods and family planning are not dropped, and one place is kept for a looking-ahead page when one is due. The windows are drafts for review.
- **A deworming page** (it has no picture yet).
- **Care Group Volunteers: one home visit and one group session a month.** A volunteer's home visit to each household now falls due every 30 days (it was every 14). The Reports count monthly home visits made as a share of those expected.
- **Meetings.** A CHW has a new **Meetings** tab: she records each Care Group meeting with its date, topic and the volunteers present (2 are expected each month), and sees for each volunteer the meetings attended and the group sessions held. A volunteer has a new **Group session** tab: she records her monthly session with its date, topic and the households that came. The Due list reminds each of them when the month's record is missing. The Reports page has a table "Meetings and group sessions" by Care Group. Records are of the new type `gm`.
- **Build 0.34.1:** the page keeps its place when a screen is redrawn after an answer is touched (a guard against a jump to the top seen on iPad).

Earlier: **pilot build 0.34** (the Register records when each worker's tablet last connected: shown as "Tablet last connected" on the Overview for each CHW, on the QIVC page for each CHW and volunteer, and on the Workers page; in Settings a pulse survey shows how many CHWs' and volunteers' tablets have connected since the question was sent out. **Server: run `server/update-0.34.sql`** in the Supabase project cbio-home-visit-register; until it is run the Register works as before and shows no connection times.)

Build 0.33 (pulse surveys: with "Pulse surveys enabled" turned on in Settings, the Administrator writes one question with two to four answers and its dates; the CHW or Care Group Volunteer asks it once in each household visited, after the danger signs, and never when a danger sign is found; results by answer and by Care Group on the Reports page; the question can be translated on the Translations tab. An "i" now explains the settings that need it: malaria vaccine, yellow fever vaccine, DHIS2 codes or UIDs, KPC interviews, Neighbor Group size and the pulse survey choices. No server change: the question travels with the programme settings and the answer with its visit, as `v.pz`.)

Earlier: build 0.32.1 (workers add landmarks to the map; landmarks are also seen by the workers below, and the distance is 500 m; run `server/update-0.32.sql` once)

**New in build 0.32: landmarks added by workers.** On the Map page, and on the census page of a census pair, **Add a landmark** records the place where the worker is standing, with a name and a kind (the same kinds that a fetched map shows, or "Other landmark"). On the map it has an orange ring and its name. A landmark belongs to the worker who added it. The Administrator and a Supervisor add one anywhere, a census pair anywhere it works, a CHW within 500 m of a household of her Care Group, and a volunteer within 500 m of one of her own households. The worker who added it sees it, and so do those above her: her CHW, the Supervisor and the Administrator. Landmarks also go down: every worker sees the Administrator's and a Supervisor's, and a volunteer sees her CHW's (a Care Group meeting site, for example). She can remove it; a CHW can also remove her volunteers', and the Administrator any. Landmarks are records of a new type (`lm`) and are left out of the de-identified export. Until `server/update-0.32.sql` has been run, a landmark stays on the tablet where it was added. The Kenya and Sierra Leone examples each have four example landmarks.

Earlier: **pilot build 0.31.1** (in example mode the IGHA list of countries shows all three example countries, and ticking one that is switched off builds its records; Record death form asks for the date of death and records nothing by default; the IGHA view lists indicators with one row for each country; no SQL to run)

**New in build 0.31.**
- **Record death and Verbal autopsy.** The first date is labelled "Today's date". A new question, "Date of death", has two boxes for a family that does not know the date: "Unknown, but within the last week" and "Unknown, but more than a week ago". The death record keeps the day it was recorded (`rep`) and, when the date was unknown, which box was ticked (`dk`); its date is then taken as 3 days, or 14 days, before the day it was recorded, and never before the child's birth. "Probable cause" is now "Suspected cause", and its list starts at "Select here". "Problems with home care or follow-up after treatment" has a third answer, "Not applicable" (stored as 2). Nothing is recorded by default any more: Save marks in red the date of death, the place, each delay, the home care question and the suspected cause until each has an answer. A verbal autopsy no longer replaces the place recorded earlier when the place is not touched again.
- **IGHA view.** A list of countries with boxes, and a box for all countries, stands above Period; the three sections show only the countries ticked. Section 3 shows each indicator's name on one row and one row for each country under it, so that any number of countries fits the width of a tablet.

Earlier: **pilot build 0.30.1** (a first draft of Krio for the Sierra Leone example; in example mode a language added by hand can be removed; no SQL to run)

**New in build 0.30: Krio drafts.** The Sierra Leone example programme offers Krio in the language list. All 345 lines of buttons, menus and questions and all 194 lines of the counselling pages have a first draft in Krio, written without review by a Krio speaker and labelled as a draft. Both sets are On for Krio from the start, so that the drafts can be shown; a Translator or the Administrator can overwrite any line, or switch a set Off, on the Translations tab. Krio is offered only to a programme that lists it (`langs`), so the Kenya example and live programmes are unchanged.

Earlier: **pilot build 0.29** (the Sierra Leone example has its own map, of part of Kenema town; no SQL to run)

**New in build 0.29: a map for the Sierra Leone example.** The Sierra Leone example programme is now the "Kenema programme" (it was the "Bo programme"). It has its own built-in map, `map/kenema.js`: 2.3 square kilometres of Kenema town with 2,845 building outlines, 196 roads and paths (85 with a name) and 20 landmarks, all from OpenStreetMap (© OpenStreetMap contributors, ODbL). Its 1,920 example households each have a census location on a building of that map, in 16 Care Group areas of 12 Neighbor Groups, with a project boundary around them (about 1.1 square kilometres) and an example census pair with 14 households, as the Kenya example has. The built-in map shown in example mode follows the programme chosen; a map chosen by an Administrator still replaces it. The example Care Group areas are named after the 16 chiefdoms of Kenema District. Also corrected: after a tablet downloaded a newly chosen map during a sync, an open Census map page did not redraw until it was opened again.

Earlier: **pilot build 0.28.1** (a Translator, and translations kept on the server; run `server/update-0.28.sql` once)

**New in build 0.28: a Translator, and translations kept on the server.** A new kind of worker, the Translator, is added by an Administrator on the Workers page. The Translator and the Administrator have a Translations tab. Two sets of text can be translated: the buttons, menus and questions of the forms (345 lines, already in Kiswahili), and the counselling pages (194 lines, mostly not yet in Kiswahili). Each language has an On/Off switch for each set and a Reviewed switch; while a set is Off, only the Translator and the Administrator see the translation, to check it. A language that is not built in is added by typing its name. A change is saved when the box is left, kept on the server with the name of the person and the date, and reaches every tablet of the programme at its next sync; with no connection it waits on the tablet. An emptied box brings back the built-in text. Translations are kept by programme. On a counselling page shown in another language the English stays in small letters under each line. A Translator receives no household, person, visit or survey record. Reports, the Model and Indicators pages, the census form and the administrator's pages are not yet translatable.

Earlier: **pilot build 0.27.4** (more landmark types on a newly fetched map: pharmacies, fuel stations, police stations, bus and lorry stations, water points, community centres, football fields, hotels and guest houses, supermarkets; a button copies the lines for overpass-turbo)

Earlier: **pilot build 0.27.3** (0.27.2 with the map Instructions (PDF) and the GeoJSON upload on the Choose a new map area screen itself)

Earlier: **pilot build 0.27.2** (0.27 with the two logos kept on the first line of the bar at every width, and with the language Download button removed from Settings: it could not work on the published site, and a new language is added in a build after a translator has reviewed it). This repository continues the app formerly called the CBIO+ Home Visit Register (repository `cbio-home-visit-register`, last build 0.8.1). It uses the same Supabase database. Workers sign in with a name and PIN, records sync through a Supabase database, and each worker sees only her own households (a Care Group Volunteer), her Care Group (a CHW) or everything (the administrator). Use test data only until the hosting location and the data protection requirements are settled and the security has been independently reviewed.

## What it does

- Census form that enrols households, with a short retrospective mortality section (births and deaths in the last 5 years)
- Two visit schedules: 10 scheduled CHW visits per household, and one CGV home visit a month beside her monthly group session
- Due lists ordered by urgency and risk (referred, sick, and youngest first)
- Danger-sign checks, referrals and counter-referrals, verbal autopsy with the four delays
- CGV dashboard of healthy practices in her households; CHW-area and administrator dashboards
- Modelled lives saved and DALYs averted (Lives Saved Tool method, simplified), measured mortality, coverage indicators
- Administrator Reports page: programme summary (lives saved and DALYs averted to date), coverage for a chosen period beside the previous period and the baseline, mortality, worker activity, and action lists; each table downloads as a CSV file and the page prints or saves as a PDF
- English and Swahili; works offline once opened

## Changes in build 0.27

- **Boundary of the project area.** On the Census map, the Supervisor or the Administrator marks points along the edge of the area where the programme works: by GPS while walking it ("Mark a point where I am standing"), or by touching the map. Points are joined in the order added; once the boundary is closed, a new point goes into the nearest stretch of the line. A point is removed by touching it and then "Remove this point". A programme may have several areas. The code is in `src/bound.js` (put into `index.html` by `build.py`).
- The boundary shows as a red line on every map (broken until it is closed). Each tablet fetches it at every sync, so the Enumerator pairs can go on recording households while it is being set.
- Once a boundary is closed, an Enumerator who records a house more than 15 m outside it is told to check with the supervisor. The house can still be recorded.
- The Supervisor and the Administrator get a list of households outside the boundary (move the boundary, or mark the house "Not in the project": its record is kept, its square gets a cross, and it is left out when the Neighbor Groups are first set), and a count of map buildings inside the boundary with no census record within 15 m.
- If two people change the boundary at the same moment, the server keeps the first change and the second person is told.
- The IGHA and CBIO-IGH logos are in the bar that heads every page.
- **Server change:** run `server/update-0.27.sql` once (or the whole of `setup.sql` again).
- Tested against a local stand-in for the server (GPS and map points, closing, the Enumerator's warning, a change made offline and sent later, the two-editor case). Not tested on a real tablet or against the live Supabase project.

## Changes in build 0.26.1

- Settings, Visit schedule: the note now says each Care Group Volunteer "visits her cohort of households every 2 weeks", since the number of households per volunteer is set per project.
- No server change.

## Changes in build 0.26

- **Kiswahili brought up to date for Care Group Volunteers and CHWs:** the referral follow-up screens, the note after a danger sign, the screens for children over 24 months, the deworming question, and the tab names Counselling pages, Map, Census map and Reports. The translations need review by a Kiswahili speaker before field use.
- Still in English only: the Enumerators' census and KPC screens, and the screens of the Supervisor, the facility and the Administrator (Reports, Model, Settings, Workers).
- No server change.

## Changes in build 0.25

- **Sierra Leone is a third example country** ("Kenema programme", called "Bo programme" before build 0.29; about 1,900 households of example records). Mortality and baseline coverage are from the Sierra Leone DHS 2019; causes of death are from the Sierra Leone national mortality survey 2018-20 (Lancet Glob Health 2022;10:e114-23). The immunization schedule is still Kenya's with yellow fever added, and is to be replaced with Sierra Leone's.
- **Example countries can be switched on and off** in the IGHA view and in Settings (example mode). Ghana is off at first, so the lists of roles stay short.
- **"At full size" in the IGHA view:** for Sierra Leone the example's figures are multiplied up to 21,000 households. This is a multiplication of the example, not a separate calculation.
- **Children over 24 months.** Routine visits end at 24 months and the child's page says so. A volunteer can touch "Ask the CHW to visit this child" for a child aged 24 to 59 months; the child then appears on the CHW's Due list until the CHW records a visit. The mortality report has a row for deaths at 24-59 months.
- The Model page names the right survey for each country, and "Reset" restores that country's defaults.
- No server change. A Sierra Leone database is not set up; `?c=sl` has no server address yet.

## Changes in build 0.24

- **The lives-saved model now runs to 59 months**, in three age bands: 0-27 days, 1-23 months and 24-59 months. Home visits still stop at 24 months; for 24-59 months the model assumes each practice continues at the level last measured, and says so on the Model page. Children count in that band only while they are on the Register at that age.
- **Two interventions added:** drinking water treated or from a safe source (Cairncross 2010), and a malaria test for fever the same or next day (treatment efficacy from Thwing 2011, reduced by an assumed factor for children tested but not treated in time). Both baselines are marked as assumed.
- **Nutrition pathway.** Where a baseline KPC has at least 100 MUAC measurements, the share of children with a MUAC under 12.5 cm at home visits is compared with that baseline, and deaths from pneumonia, diarrhoea, measles and other infections are scaled by the hazard ratios for wasting in Olofin et al. 2013 (PLoS ONE 8(5):e64636). Without such a baseline the pathway is left out.
- **Trend correction.** The Overview and the Model page also give lives saved after allowing for a rise in coverage that would have happened without the programme (a setting, in percentage points a year; the default of 1 is an assumption).
- **Cost of each life saved**, when the administrator enters the programme cost so far on the Model page.
- **Deworming** is asked at the 18-month visit and in the KPC, and is reported as coverage. It adds no modelled lives.
- **Check against a published result.** The Model page runs the same formulas on the baseline and final coverage of the Food for the Hungry Care Group project in Sofala, Mozambique (2005-2010) and shows the result beside the published Lives Saved Tool estimate (30% fewer under-5 deaths, 6,848 lives; Perry et al. 2015) and the project's own Bellagio estimate (43%, 27,278). This model gives 19% (range 11% to 23%) and 2,300 to 3,500 lives. It leaves out care for pneumonia and malaria treatment, for which the project tables have no baseline, and some shares of deaths by cause for Mozambique in those years are assumptions still to be checked.
- Settings saved by an earlier build gain the new rates and interventions when opened. No server change.

## Changes in build 0.23

- **Faster reports for large programmes.** Report calculations now look records up through indexes and work out coverage once for each drawing of the screen. Every report, register and overview gives the same figures as build 0.22 (76 screens compared across the example roles). With an example of 20,654 households and 403,179 visits on a test machine: Reports page about 1.3 seconds (was about 10), Overview about 0.7 seconds (was about 7).
- **Several records saved in one action are written to the device once**, and a large download from the server merges quickly and continues until it is complete.
- **Known limit:** each save still rewrites all records held on the device. For a CHW or volunteer this is small. For an Administrator holding 20,654 households it takes about 3 seconds for each change she saves.
- No server change.

## Changes in build 0.22

- **Supervisors and health facilities can be limited to their own CHWs.** On the Workers page the administrator links each CHW to her Supervisor and to her health facility account. A Supervisor or facility with CHWs linked receives only the records of those CHWs and their volunteers, and lists only those workers. One with no CHWs linked receives the whole programme, as before. When a link changes, the newly linked Supervisor or facility receives the CHW's earlier records at the next sync, and a computer that is now limited drops the records of the other CHWs. KPC interviews still reach every Supervisor, because that report is for the whole programme.
- **Server:** run `server/setup.sql` again. Until then the links cannot be saved.
- **Measured size limit for the Administrator.** With an example of 20,654 households and 403,179 visits (26 months of records) on a test machine: 133 MB of records, about 300 MB of browser memory, about 10 seconds to draw the Reports page and 7 seconds for the Overview. Drawing a KPC sample took under 1 second.

## Changes in build 0.21

- **KPC rounds after the baseline.** In Settings the administrator enters up to four planned dates (for example every two years, or one date at the end of the project). A date can be changed until its sample is drawn. From 14 days before a date, the administrator's Overview and Report 8 show a reminder. "Draw the sample" chooses households at random from the Register (the number set by the slider, in each age group) and shares them among the census pairs, who see them under "KPC interviews to do" with the landmark and a link that opens the location in a map app.
- **Children aged 24 to 59 months are listed at the census** (name, sex, date of birth) whenever a KPC is planned. They are kept on the household record for sampling and get no routine visits. Children who pass 24 months on the Register are also in the sampling list.
- **One child chosen at random.** When a household has more than one child in an age group, the Register chooses one at random, once, and the interview is about that child. The questions use the child's name.
- **Exclusive breastfeeding** is measured two ways: only breast milk yesterday for children aged 0 to 5 months (the DHS method), and exclusively breastfed to 6 months from the recall of carers of children aged 6 to 11 months (the age when liquids and then foods were first given). The report also shows the share still exclusively breastfed after each month.
- **Vaccines:** the carer is asked whether the child has ever had any vaccine; then the card is asked for and pentavalent 1, pentavalent 3 and measles-rubella 1 are recorded from it. Zero-dose can be read both from the carer's report and from the card.
- **Report 8** now shows every round in date order for each indicator, each with its confidence interval, and "Current, based on HVs" last. A home-visit figure outside the interval of a round is flagged "HVs higher" or "HVs lower", with a note on possible under-reporting or over-reporting during home visits.
- **Server:** run `server/setup.sql` again. It adds the sample assignments, which only the administrator can create and only the Enumerators, Supervisors and the administrator receive.

## Changes in build 0.20

- **Baseline KPC survey during the census.** KPC stands for Knowledge, Practice and Coverage. When the administrator turns it on in Settings, Enumerators interview a sample of households while they do the census. Households are chosen by systematic sampling: every nth completed household with a child aged 0 to 23 months, and every nth with a child aged 24 to 59 months, counted separately for each census pair from a different starting point. The administrator sets the number of interviews wanted in each age group (a slider, 200 by default), the number of households expected in the census, and the expected share of households with a child in each age group; Settings shows the resulting intervals. The census form asks Enumerators for the number of children aged 24 to 59 months.
- **KPC interview.** One interview covers the youngest child in each chosen age group and the household: antenatal care, birth, breastfeeding, diet, vaccines from the card, vitamin A, deworming, treated nets, care for diarrhoea, suspected pneumonia and fever, family planning, upper-arm measurement, handwashing, water and stool disposal. A carer who is not at home is kept on the Enumerators' list for a call-back.
- **Report 8, KPC survey and home-visit records.** For each indicator the report shows the KPC estimate with its 95% confidence interval (Wilson method) as a bar, beside the figure from home-visit records for the 12 months to the end of the survey round. A row is flagged when the home-visit figure falls outside the interval.
- **Independence.** KPC interviews are recorded by Enumerators only. CHWs and Care Group Volunteers never receive them; Supervisors and the Administrator do.
- **Example data** has a baseline round and a round at two years, 200 children in each age group, so that the report can be seen. Collecting a round after the baseline is not built yet.
- **Server:** run `server/setup.sql` again in the Supabase project `cbio-home-visit-register`. Until then, KPC interviews stay on the Enumerators' tablet and are not sent.

## Changes in build 0.19

- **Example data.** The Care Group Volunteers' two-weekly visits now go back to each woman's or child's enrolment. Before, they covered the last six months only. The people, households and other records of the example are unchanged.

## Changes in build 0.18

- **Example data.** Referrals and QIVC observations now cover the two years since the example census, so that reports for "Last 12 months" and "Since start" show them in every quarter. Before, the referrals went back about four months and the QIVC observations about eight.

## Changes in build 0.17

- **Verbal autopsy.** Answering Yes to "Delay in reaching a health facility" stopped the form from being shown, because of a mistake in the question about the reasons that follows it. Fixed. Found while building the training manual.
- **Blood pressure.** When the upper number alone is in the danger range, the box for the lower number now stays on the form, so that both can be recorded.

## Changes in build 0.16

- **Nothing slows a referral.** As soon as a visit shows a danger sign, the questions not yet answered are put aside and the visit saves at once. Removing the danger sign brings the questions back. Answers not collected are missing from that visit in the reports.

## Changes in build 0.15

- **Danger signs.** When a visit finds a danger sign, the Register no longer offers counselling pages after the visit is saved. It returns to the person's page with a red notice: the family leaves for the health facility, and counselling waits for the next visit.

## Changes in build 0.14

- **Counselling pages.** A new tab for CHWs, volunteers, supervisors and the administrator, with 28 pages in four groups (pregnancy, newborn, child, household). Each page has a picture, an opening question, three or four messages and a commitment to ask for. The code is in `src/pages.js` and the pictures in `pages/`.
- **In the home visit.** After a CHW or volunteer saves a visit, the Register offers up to four pages that fit what the visit found (for example a "No" to iron tablets, or a vaccine still due). For each page the worker records whether she counselled and whether the family agreed to try. The answers are kept on the visit record (`cp`).
- **Status of the content.** The messages were written for this Register in line with current guidance and are a **draft for review: not yet pre-tested or clinically reviewed**. Each page says so.
- **Pictures and credit.** The pictures are from Care Group flip charts by Food for the Hungry and partners for Mozambique, South Sudan, Burundi and Uganda, and the Nurturing Care Group water, sanitation and hygiene module, produced with support from USAID and shared on caregroupinfo.org. Some carry captions in Portuguese or Kirundi, or advice from the year they were drawn.

## Changes in build 0.13

- **Built-in map.** `map/default.js` now covers Mosocho and Raganga in Bogusero Ward (12.2 km²): roads, paths, one landmark and 39 buildings from OpenStreetMap, plus 8,418 building outlines from Google Open Buildings v3 (confidence 0.70 or higher, CC BY 4.0 and ODbL), because OpenStreetMap has few buildings traced there. The map credits both sources.
- **Example data.** Each example household sits on a real building of that map.
- **Map fetch.** The map-area page tries four OpenStreetMap servers and, when all fail, says what each one answered.
- **SQL scripts** refuse to run in the CMD Register's database.

## Changes in builds 0.11 and 0.12 (run `server/setup.sql` again)

- **Census pairs (Enumerators).** A new sign-in (role `enum`) with its own green screens. At each house the pair records the location, describes how to find the house, and records what they found at the door (eight outcomes, including nobody home, refusal and a vacant building). Where an adult agrees, the usual census form follows. Houses to visit again are on a Call-backs page. Census households stay with the pair until the Neighbor Groups are fixed.
- **Location for every census.** CHWs and volunteers adding a household also record its location and a description.
- **Census map.** Every role has a map of the households in its scope, drawn on buildings, roads and landmarks from OpenStreetMap. The built-in area is Bogusero Ward, Kisii County; The Administrator can choose another area or upload a GeoJSON file; `docs/map-area-guide.pdf` gives the steps (its screenshots are from the CMD Register).
- **Neighbor Groups and Care Group areas.** The Administrator has the app propose Neighbor Groups from the census locations, balanced by households with a pregnant woman or a child under 24 months (10 for each volunteer), moves single households, and fixes the groups. Then the Neighbor Groups are divided into Care Group areas (12 for each CHW), by suggestion or by hand, and fixed. Then each group's volunteer is recorded from the women of the group, with a new or an existing sign-in. A fixed step is changed only after the PIN is entered again, and each change is listed. Both numbers are in Settings. The plan is kept with the programme's settings.
- **Households added later.** A household a volunteer adds inside her own group waits for her CHW to confirm it. One outside her group, or outside every group, goes to the Administrator to place.
- **Example data.** 10 households for each volunteer (960 in Kenya, plus 14 demonstration census households), each with a location in the placeholder area, and the Neighbor Groups, areas and volunteers already fixed. The Ghana example has no locations. Changes to the example groups are not kept when the page is reloaded.
- **Source files.** The map and Neighbor Group code is in `src/geo_core.js` (carried over from the CMD Register) and `src/geo_mch.js`. After changing either, run `python3 build.py`, which puts them into `index.html`.

## Changes in build 0.10 (run `server/setup.sql` again)

- **Supervisor closes referrals.** A Supervisor has a Referrals tab and can close a referral as declined or as seen elsewhere. The CHW still can.
- **Health facility staff.** A new sign-in for facility staff (role `fac`), added on the Workers page. Facility staff see the programme's referrals, confirm arrival and record the counter-referral, and can read the Reports. They cannot change other records.
- **Server.** `server/setup.sql` now also allows a census pair (role `enum`), stores a census map chosen by the administrator, and removes household locations from the de-identified export. The census screens and map follow in the next builds.

## Changes in build 0.9

- **Name.** The app is now the CBIO+ MCH Register. A link ending in `#example` opens the example data, as `#demo` does.
- **Answers required.** In a home visit, every Yes/No and single-choice question must be answered before the visit is saved, as lists already were. Questions start unanswered. Measurements typed as numbers stay optional.
- **Referral follow-up.** A CHW or a Care Group Volunteer adds a follow-up entry to an open referral: what has happened, every reason given for not going, and what was agreed with the family. The entries are kept as a history on the referral. Only the CHW closes a referral, as declined or as seen at another facility (self-reported, with the facility's name). The Reports page counts referrals by outcome and lists the reasons for not going. No database change is needed.
- **Example data.** Some example referrals are older and carry follow-up entries, so that reports for past periods show them.

## Monthly report for DHIS2 (version 0.8)

Section 7 of the Reports page builds a monthly data set for the national DHIS2 (in Kenya, KHIS). The user picks a month; the page shows one value per indicator per community unit and downloads it as a CSV or JSON file in the DHIS2 data value set format, ready for the DHIS2 Import/Export app (Data import, ID scheme Code or UID, dry run first).

- **Organisation units.** Each Care Group is reported as one community unit. Two Care Groups given the same code are added together.
- **Indicators.** 25 monthly counts modelled on the community summary (MOH 515): households registered and visited, home visits by CHWs and by Care Group Volunteers, pregnant women registered and visited, live births (in and outside a facility, and with 4 or more antenatal contacts), newborns visited within 48 hours, children given ORS, zinc or care for pneumonia, children with low MUAC, zero-dose children, referrals made and completed, and deaths (0-27 days, 1-23 months, maternal) and stillbirths. Counts of children are distinct children, not visits.
- **Codes.** The administrator enters the DHIS2 code or UID of each data element and each community unit in Settings (DHIS2 codes). Until then the file carries placeholder codes beginning `CBIO_`, which DHIS2 rejects. The real codes come from the county or district health records officer; the Ministry's data set may not have a matching element for every indicator, and unmatched rows can be deleted before import.
- **Not yet built.** Sending the data straight to DHIS2 from the server each month. That needs a DHIS2 account issued by the Ministry and must run on the server, never from a tablet, so that the Ministry's credentials are not stored on field devices.

## QIVC: quality of work (version 0.6)

A supervisor observes a home visit or a group session and marks each step of a Quality Improvement and Verification Checklist (QIVC). Two checklists are built in: the group-session checklist (42 steps) and a home-visit checklist (39 steps) that adds correct use of the app's visit form to the individual counselling checklist. A CHW observes her own volunteers; a new Supervisor role (`sup`) observes CHWs and volunteers and can read the programme's Reports, but cannot write household records; the administrator can observe anyone; nobody can score herself. Score = Yes / (Yes + No); below 70% for volunteers and 80% for CHWs is flagged. Results appear under the worker's My results, on the QIVC tab (by Care Group, with each worker's history), in report 5 (scores by area, steps most often not done, workers who need the most support) and, as means, on the IGHA Countries tab. An existing database needs `server/setup.sql` run again for the Supervisor role and for QIVCs to sync.

Supervision schedule (version 0.7): the Due list prompts whom to observe next. Each volunteer gets one home-visit and one group-session QIVC every 6 months from her CHW (24 per Care Group of 12, about 1 a week); each CHW gets the same two every 3 months from the Supervisor. Workers never observed are offered first, in an arbitrary but stable order, then the worker whose last QIVC of that kind is oldest. On a CHW's Due list the supervision visits sit below the urgent and needs-attention home visits and above the routine ones; the Supervisor has a Due list of supervision visits only. From 0.7.1, a worker whose latest score on a checklist is below target (70% volunteers, 80% CHWs) is offered again for that checklist 4 weeks after the low QIVC, ahead of the routine schedule and lowest score first; one visit a week stays reserved for the routine schedule. The list asks for at most 2 supervision visits a week from a CHW, and 3 a week and 12 a month from a Supervisor. No database change is needed.

## Area settings (version 0.5)

The administrator's Settings tab has three switches, saved with the programme's settings: malaria-endemic area (when off, the questions on treated nets and malaria testing are not asked and nets are left out of the lives-saved model), malaria vaccine in the schedule, and yellow fever vaccine in the schedule. Version 0.5 also asks pregnant women how many of 10 food groups they ate yesterday, and asks about disposal of the child's stool at the 9-month stage as well as at 6 and 18 months.

## Several partners and countries (version 0.4)

The design is one database per country, holding the identified records, and one central IGHA database that receives a de-identified copy.

Built and tested:

- **Programmes.** A programme is one partner's work in one country. In `server/setup.sql`, workers and records carry a programme; a programme administrator sees and manages only that programme; the country administrator (the account made by first-time setup) creates programmes and their administrators and sees all of them. Each programme can save its own settings; otherwise it uses the country's.
- **Country settings.** Kenya and Ghana presets (baseline mortality, baseline coverage, immunization schedule) are in `index.html` (`DEFAULT_CFG`, `GH_CFG`). Ghana is English only.
- **Country address.** Each country database has an entry in `SERVERS` in `index.html`; its address is the app address followed by `?c=` and the country code (for example `?c=gh`). Kenya is the default. Each country keeps separate storage on the tablet.
- **De-identified export.** `cbio_deid_export(token, since)` (country administrator only) returns records without names, villages or free text, with record numbers replaced by untraceable codes and all dates of a household moved by the same number of days (between -14 and +14), so ages and intervals stay exact.
- **IGHA view in the example data.** The link ending in `#demo` opens as IGHA and shows Kenya and Ghana side by side: programmes, mortality, and behaviour and coverage indicators, each calculated with that country's settings.

Not yet built:

- The central IGHA database and the scheduled job that copies each country's de-identified export into it. Until then the IGHA view works only with the example data.
- A Supabase project for Ghana (the `gh` entry in `SERVERS` is empty).

An existing database needs `server/setup.sql` run again to gain the programme functions. The app also works with a database that has not been updated; the programme features are then hidden.

## Keeping the database awake

Supabase pauses a Free Plan project after about 7 days without database activity. The workflow in `.github/workflows/keepalive.yml` calls the small `cbio_ping` function every 3 days, which counts as activity. Until `server/setup.sql` has been run again (to add `cbio_ping`), it falls back to another harmless call. Run it by hand from the Actions tab (Keep the database awake, then Run workflow). GitHub turns off scheduled workflows in a repository with no commits for 60 days and sends an email first; turning it back on is one click on the Actions tab. A paid Supabase plan is never paused and also has daily backups.

## Documents

- `docs/CBIO_MCH_Register_User_Manual.pdf`: user manual with screenshots, for build 0.41 (screenshots taken from the example data by `docs/make_shots.py`, PDF built by `docs/make_manual.py`)
- `docs/CBIO_Behaviours_by_Visit.pdf`: behaviours to promote before each visit, for ordering Care Group lessons (built by `docs/make_behaviours_pdf.py`)

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: forms, logic, country configuration, example data generator |
| `sw.js` | Service worker that keeps the app available offline. Change `VERSION` whenever `index.html` changes |
| `manifest.webmanifest`, `icon-*.png` | Let Android install the app on the home screen |

## Publishing with GitHub Pages

1. Repository **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
2. Choose branch `main`, folder `/ (root)`, and save.
3. After a minute the app is at `https://<username>.github.io/<repository>/`.

## Installing on a tablet

1. Open the app address in Chrome while connected.
2. Chrome menu → **Add to Home screen** (or **Install app**).
3. Open it from the home screen. It now works with no connection.

## Example data

Choose **Try it with example data** on the opening screen: 8 CHW areas, 96 CGVs and 960 households. Care Group 8 is set up as a newly censused area with no visits. Example records are rebuilt at each start, never stored and never sent to the server.

## Server setup (once)

1. In Supabase, open **SQL Editor**, paste the whole of [`server/setup.sql`](server/setup.sql) and run it. It can be run again safely.
2. Open the app, choose **First-time setup (administrator only)**, and create the administrator. This works once; do it straight after step 1.
3. As administrator, open **Workers** and add each CHW, then her Care Group Volunteers, giving each a sign-in name and a PIN of 6 or more digits.

The project URL and publishable key are set near the top of the script in `index.html` (`SERVER`). Both are public values. The secret key and database password are never used by the app.

## How signing in and syncing work

- The first sign-in on a tablet needs a connection. After that the app opens offline and asks for the PIN each time.
- Records are saved on the tablet first and sent when a connection is available. The newest edit of a record wins.
- The app never touches database tables directly. Every table is locked by Row Level Security; the app calls functions that check the session and the worker's scope.
- Five wrong PINs lock a worker for 15 minutes. The administrator can set a new PIN.
- Signing out removes that worker's records from the tablet. Records not yet sent are lost, and the app warns first.
- **Try it with example data** on the opening screen runs the generated example (8 CHW areas, 960 households) and never contacts the server.

## Testing

`server/setup.sql` and the app were tested end to end against an in-process PostgreSQL that imitates the Supabase function interface: several simulated tablets, scope checks, offline entry and later sync. They have not yet been exercised by an independent reviewer.

## Next stage

- SMS alert to the CHW when a volunteer records a danger sign
- Additional languages, and review of the Swahili text by a native speaker
- Review of the model parameters against the current Lives Saved Tool
- Independent security review; hosting that meets Kenya's data protection rules

## Sources for the Kenya defaults

Baseline mortality and coverage: Kenya Demographic and Health Survey 2022. Maternal mortality: 2019 census. Effect sizes: published Lives Saved Tool reviews (cited on the Model page). Values marked "assumed" on the Model page have no national source and should be replaced with project baseline data.
