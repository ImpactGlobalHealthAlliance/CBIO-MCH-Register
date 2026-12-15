"""Builds CBIO_MCH_Register_User_Manual.pdf from the screenshots taken by make_shots.py.
Run: python3 make_shots.py png ; python3 make_manual.py png [output.pdf]"""
import sys, os, io
from PIL import Image as PI, ImageChops
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer, Image, PageBreak, KeepTogether, ListFlowable, ListItem

SRC = sys.argv[1] if len(sys.argv) > 1 else "shots"
OUT = sys.argv[2] if len(sys.argv) > 2 else "CBIO_MCH_Register_User_Manual.pdf"
HERE = os.path.dirname(os.path.abspath(__file__)); JPG = os.path.join(HERE, "shots"); os.makedirs(JPG, exist_ok=True)
VER, DATE = "0.57", "16 December 2026"
URL = "https://tdavismph.github.io/CBIO-MCH-Register/"
INK, MUTED, LINE, BAND, ACC = colors.HexColor("#16302b"), colors.HexColor("#5b6b68"), colors.HexColor("#c9d3d1"), colors.HexColor("#e6eeec"), colors.HexColor("#1f66a8")
st = lambda n, **k: ParagraphStyle(n, fontName=k.pop("font", "Helvetica"), textColor=k.pop("color", INK), **k)
T0 = st("t0", font="Helvetica-Bold", fontSize=24, leading=29, spaceAfter=6)
T1 = st("t1", fontSize=12, leading=16, color=MUTED, spaceAfter=14)
H1 = st("h1", font="Helvetica-Bold", fontSize=15, leading=19, spaceBefore=6, spaceAfter=6, keepWithNext=1)
H2 = st("h2", font="Helvetica-Bold", fontSize=11.5, leading=15, spaceBefore=10, spaceAfter=4, keepWithNext=1)
P = st("p", fontSize=9.6, leading=13.4, spaceAfter=6)
LI = st("li", fontSize=9.6, leading=13.2)
CAP = st("cap", fontSize=8.2, leading=10.5, color=MUTED, spaceBefore=3, spaceAfter=10)
C = st("c", fontSize=8.6, leading=11.2)
TH = st("th", font="Helvetica-Bold", fontSize=8.2, leading=10.5)
NOTE = st("note", fontSize=9.2, leading=12.6, backColor=BAND, borderPadding=7, spaceBefore=6, spaceAfter=12, leftIndent=7, rightIndent=7)
TOC = st("toc", fontSize=10, leading=15)
FIG = [0]

def jpg(name, crop=None):
    """crop = (top, bottom) in CSS pixels of the 820-wide screen; blank space at the bottom is trimmed."""
    im = PI.open(os.path.join(SRC, name + ".png")).convert("RGB"); k = im.width / 820.0
    if crop: im = im.crop((0, int(crop[0] * k), im.width, min(im.height, int(crop[1] * k))))
    bg = PI.new("RGB", im.size, im.getpixel((3, im.height - 3))); box = ImageChops.difference(im, bg).getbbox()
    if box and box[3] < im.height - 30: im = im.crop((0, 0, im.width, box[3] + 24))
    path = os.path.join(JPG, name + ("_%d_%d" % crop if crop else "") + ".jpg"); im = im.resize((int(im.width * 0.8), int(im.height * 0.8)), PI.LANCZOS); im.save(path, quality=82); return path, im.size

def img(name, crop, w, maxh):
    path, (pw, ph) = jpg(name, crop); h = w * ph / pw
    if h > maxh: w, h = w * maxh / h, maxh
    i = Image(path, width=w, height=h); return i

def fig(caption, *items, w=None, maxh=150 * mm):
    maxh = min(maxh, 100 * mm)
    """items: (name, crop) pairs placed side by side."""
    FIG[0] += 1; n = len(items); W = (w or (165 * mm if n > 1 else 120 * mm)); each = (W - (n - 1) * 5 * mm) / n
    cells = [img(nm, cr, each, maxh) for nm, cr in items]
    t = Table([cells], colWidths=[each + (5 * mm if i < n - 1 else 0) for i in range(n)],
              style=TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]
                               + [("BOX", (i, 0), (i, 0), 0.5, LINE) for i in range(0)]))
    t.hAlign = "LEFT"
    return KeepTogether([t, Paragraph("<b>Figure %d.</b> %s" % (FIG[0], caption), CAP)])

def steps(*xs): return ListFlowable([ListItem(Paragraph(x, LI), leftIndent=16, spaceAfter=3) for x in xs], bulletType="1", bulletFontName="Helvetica-Bold", bulletFontSize=9.6, leftIndent=16)
def bullets(*xs): return ListFlowable([ListItem(Paragraph(x, LI), leftIndent=14, spaceAfter=2.5) for x in xs], bulletType="bullet", start="•", leftIndent=14, bulletFontSize=9)
def table(head, rows, widths):
    data = [[Paragraph(h, TH) for h in head]] + [[Paragraph(x, C) for x in r] for r in rows]
    t = Table(data, colWidths=widths, repeatRows=1, style=TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, 0), 0.8, INK), ("LINEBELOW", (0, 1), (-1, -1), 0.3, LINE),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5), ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4)]))
    t.hAlign = "LEFT"; return t
def footer(c, d):
    c.saveState(); c.setFont("Helvetica", 7.5); c.setFillColor(MUTED)
    c.drawString(d.leftMargin, 9 * mm, "CBIO+ MCH Register | User manual | Version %s, %s" % (VER, DATE)); c.drawRightString(A4[0] - d.rightMargin, 9 * mm, "Page %d" % d.page); c.restoreState()

doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=16 * mm, bottomMargin=17 * mm, title="CBIO+ MCH Register: User Manual", author="Impact Global Health Alliance")
W = doc.width; S = []; A = S.append

LOCY = (7460, 8464)   # top of "Where visits were recorded" and of its spot-check list on the Reports page for one area (make_shots.py prints them as MARKS1)

# ------------------------------------------------------------------ cover and contents
A(Spacer(1, 30 * mm)); A(Paragraph("CBIO+ MCH Register", T0)); A(Paragraph("User manual for Care Group Volunteers, Community Health Workers, Supervisors, census pairs, facility staff, Translators and the Administrator", T1))
A(Paragraph("Version %s (pilot build) · %s · Kenya configuration" % (VER, DATE), P)); A(Spacer(1, 8 * mm))
A(Paragraph("<b>Status of this build.</b> Use test data only. Records of real families should not be entered until three matters are settled: where the database is hosted (it is currently in Frankfurt, "
            "which Kenyan data protection rules treat as a transfer of personal data out of the country), the Kenyan data protection requirements for the project, and an independent security review. "
            "The counselling pages, their pictures and the Kiswahili text are drafts that have not yet been pre-tested, clinically reviewed or checked by a native speaker. "
            "All names in the screenshots come from the built-in example data and do not refer to real people.", NOTE))
A(Paragraph("This manual replaces the manual for version 0.7.4 of the CBIO+ Home Visit Register, the former name of this app.", P))
A(Paragraph("Contents", H2))
for x in ["1. What the Register does", "2. Getting started: installing, signing in, working offline, languages", "3. Permission to visit, phone numbers and the Contact page", "4. Care Group Volunteer: step by step",
          "5. Community Health Worker: step by step", "6. Counselling pages", "7. Census, map and Neighbor Groups", "8. Supervisor and health facility staff", "9. Administrator: step by step",
          "10. What the reports can tell you", "11. Problems and their solutions", "12. Several partners and countries", "Annex A. Visit schedule"]: A(Paragraph(x, TOC))
A(PageBreak())

# ------------------------------------------------------------------ 1
A(Paragraph("1. What the Register does", H1))
A(Paragraph("The CBIO+ MCH Register is an app for low-cost tablets. It keeps a register of households that have a pregnant woman or a child under 24 months, tells each worker which "
            "home visits are due, guides her through the questions for each visit, offers counselling pages that fit what the visit found, and turns the answers into coverage, mortality and lives-saved figures for the programme. "
            "CBIO+ combines the census-based, impact-oriented approach (every household is registered and visited routinely) with Care Groups (volunteers who each serve a small number of neighbouring households).", P))
A(Paragraph("Who uses it", H2))
A(table(["User", "What she or he does in the Register", "Sees"], [
    ["Care Group Volunteer (CGV)", "Serves one Neighbor Group: about 10 neighbouring households with a pregnant woman or a child under 24 months. Each month she makes one home visit to each household and holds one group session with the women of her households. "
     "At a home visit she asks the questions for the woman's or child's current stage, checks for danger signs and measures the child's upper arm (MUAC, mid-upper arm circumference).", "Her own households"],
    ["Community Health Worker (CHW)", "Supports one Care Group of about 12 volunteers (about 120 households). The CHW makes 10 scheduled visits to each household: 2 in pregnancy, then at day 1-2, day 3, day 7, 6 weeks, 14 weeks, 6, 9 and 18 months. "
     "The CHW also records Care Group meetings, manages referrals, carries out verbal autopsies (structured interviews with the family after a death) and observes her volunteers at work.", "All households of the Care Group"],
    ["Supervisor", "Observes CHWs and volunteers and fills out a QIVC (Quality Improvement and Verification Checklist) for each observation, closes referrals, and sets the boundary of the project area on the map.", "Her CHWs and their volunteers, the Reports and the Census map"],
    ["Health facility staff", "Confirm that a referred woman or child arrived, and record the counter-referral (diagnosis, treatment and the date for a follow-up home visit).", "Referrals, the Census map and the Reports"],
    ["Census pair (Enumerators)", "Two people who go from house to house at the start of a programme, record the location of every house and what they found at the door, fill in the census form, and carry out KPC survey interviews (KPC: Knowledge, Practice and Coverage).", "The houses they recorded, and their interview list"],
    ["Translator", "Corrects the Kiswahili text and writes other languages.", "The Translations tab and the counselling pages. No household or personal records"],
    ["Administrator", "Creates the worker accounts, fixes the Neighbor Groups and Care Group areas, reads the dashboards and reports, and adjusts the settings.", "Everything in the programme"]], [W * .20, W * .56, W * .24]))
A(Paragraph("Main functions", H2))
A(bullets("<b>Census.</b> Records each house with its location, enrols the household and its pregnant women and children, and asks a short set of questions on births and deaths in the last 5 years (used to estimate baseline mortality).",
          "<b>Permission.</b> The family is asked at the census and again before the first home visit whether it agrees to be visited, and may stop at any time (section 3).",
          "<b>Due list.</b> Shows each worker who needs a visit, most urgent first.",
          "<b>Visit forms.</b> A short question set for each stage from pregnancy to 23 months, in English or Kiswahili.",
          "<b>Danger signs and referrals.</b> A danger sign creates a referral at once. Follow-up entries, arrival at the facility and the counter-referral are recorded on the referral.",
          "<b>Counselling pages.</b> 29 pages, each with a picture, an opening question, messages and a commitment to ask for. After a visit the Register offers up to four pages (section 6).",
          "<b>Meetings.</b> The CHW records each Care Group meeting; the volunteer records her monthly group session.",
          "<b>Where visits are recorded.</b> The tablet notes where it is when a visit is saved, asks the worker when it is far from the house, and reports the result for spot checks (sections 4.8 and 8.2).",
          "<b>Map.</b> Every worker has a map of her households on buildings, roads and landmarks, and can add landmarks.",
          "<b>Births and deaths.</b> A birth record, a death record, and a verbal autopsy that identifies delays in recognising the problem, deciding to seek care, reaching care and receiving care.",
          "<b>Results and reports.</b> Coverage indicators, measured mortality, modelled lives saved and DALYs averted (disability-adjusted life years: years of healthy life gained), worker activity, quality of work, KPC survey results, and lists of women and children who need action.",
          "<b>Offline working.</b> Every record is saved on the tablet first and sent to the central database when a connection is available."))
A(Paragraph("What it does not do", H2))
A(bullets("It does not replace clinical judgment or the Ministry of Health registers. It records what the worker observes and what the family reports.",
          "It does not model maternal lives saved. The lives-saved figure covers children from birth to 59 months.",
          "It does not send data to the national DHIS2 by itself. The Reports page prepares a monthly file that a records officer imports.",
          "Its Kiswahili text and its counselling pages are drafts. Both need review in the project area before field use."))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 2
A(Paragraph("2. Getting started", H1))
A(Paragraph("Opening and installing the app", H2))
A(Paragraph("The Register is a web page that the tablet stores, so after the first opening it works without a connection. Its address is <font color='#1f66a8'>%s</font>" % URL, P))
A(steps("Connect the tablet to the internet and open the address in the browser.",
        "<b>Android (Chrome):</b> tap the three-dot menu, then <b>Add to Home screen</b> (on some tablets <b>Install app</b>). <b>iPad or iPhone (Safari):</b> tap the Share button, then <b>Add to Home Screen</b>.",
        "From then on, open the Register from its icon on the home screen."))
A(Paragraph("Trying it with example data", H2))
A(Paragraph("On the first screen, <b>Try it with example data</b> loads an invented programme in Kenya (8 CHWs, 96 volunteers, 960 households). Example programmes for Sierra Leone and Ghana can be switched on in Settings. "
            "Example records are rebuilt each time the Register starts; nothing in example mode is kept or sent to the database. A selector at the top lets you look at the Register as IGHA (all countries), as the Administrator, "
            "the Translator, the Supervisor, facility staff, a census pair, any CHW or any volunteer. The address <font color='#1f66a8'>%s#demo</font> always opens the example data." % URL, P))
A(fig("The first screen (left) and the sign-in screen (right).", ("welcome", (0, 300)), ("signin", (0, 370))))
A(Paragraph("Signing in", H2))
A(steps("Tap <b>Sign in</b>.", "Type the sign-in name and the PIN (a number of 6 or more digits) that the Administrator gave you, then tap <b>Sign in</b>. This first sign-in needs a connection.",
        "The tablet downloads your households. After that you can work offline."))
A(Paragraph("When the Register is reopened it asks for the PIN again. This check works offline. After 5 wrong PINs, the account is locked for 15 minutes. A worker who forgets her PIN asks the Administrator for a new one. "
            "Signing out removes that worker's records from the tablet, so sign out only when the tablet shows no records waiting to be sent.", P))
A(Paragraph("The top bar", H2))
A(bullets("<b>Online / Offline.</b> Shows whether the tablet has a connection. Records are sent a few seconds after each save when the tablet is online, and wait on the tablet when it is not.",
          "<b>Language.</b> Switches between English and Kiswahili at any time, including in the middle of a visit. A programme may add other languages (section 9.6).",
          "<b>Tabs.</b> Each kind of user has its own tabs. On a narrow screen, slide the row of tabs sideways to reach the last ones."))
A(fig("The volunteer's Due list in Kiswahili (left) and a counselling page in Kiswahili, with the English in small letters under each line (right).", ("sw_due", (0, 700)), ("sw_page", (225, 925)), maxh=110 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 3
A(Paragraph("3. Permission to visit, phone numbers and the Contact page", H1))
A(Paragraph("Taking part is the family's choice. The Register asks for the family's answer at two moments, records it for the household, and acts on it. Every choice starts unanswered, so the worker records what the family says and nothing is assumed.", P))
A(Paragraph("3.1 At the census", H2))
A(Paragraph("After the census pair explains the programme at the door, the question <b>Does the household agree?</b> has three answers.", P))
A(table(["Answer", "What follows"], [
    ["Yes", "The census is completed now, and a volunteer may visit later."],
    ["Census only (no later contact)", "The census is completed now. The household receives no home visit and no invitation, and is not drawn for a KPC survey interview. It is still counted in the census figures."],
    ["No", "Nothing about the family is recorded. The house is counted as a refusal."]], [W * .30, W * .70]))
A(Spacer(1, 4))
A(Paragraph("3.2 Before the first home visit", H2))
A(Paragraph("The first time a volunteer or a CHW starts a visit to a household, the Register shows the words to say and asks for the answer of the mother or caregiver.", P))
A(fig("The question before the first home visit.", ("consent", (225, 950)), w=112 * mm))
A(table(["Answer", "What follows"], [
    ["Yes, visits and group meetings", "The visit continues. The question is not asked again."],
    ["Group meetings only, no home visits", "The household leaves the Due list. It stays on the volunteer's list for the monthly group session."],
    ["Not now (ask again at the next scheduled contact)", "No visit today. The Register asks again at the next visit that falls due."],
    ["No", "The household leaves the Due list and the group session list. Do not ask again for 12 months unless the family asks or a referral brings them back."]], [W * .36, W * .64]))
A(Spacer(1, 6))
A(Paragraph("For any answer other than Yes, the worker may record the reasons the family gives, from a list and in the family's own words. Do not press for a yes. "
            "<b>If the mother or the child has a danger sign, do not wait for this question:</b> tap <b>A danger sign needs attention now: go to the visit</b>.", P))
A(Paragraph("3.3 Stop visits, and Resume visits", H2))
A(steps("Open the woman or child from the <b>Register</b> and tap <b>Stop visits</b>.",
        "Enter the date she asked, and what she wants to stop: home visits only (she is still invited to group sessions), or home visits and group sessions.",
        "Tap each reason she gives, if she gives any, and write any other reason in her words. Thank her, and say that she may change her mind at any time.",
        "Tap <b>Save</b>."))
A(fig("The Stop visits form.", ("stop", (270, 1250)), w=100 * mm, maxh=120 * mm))
A(Paragraph("<b>What changes after a family declines or stops.</b> The household leaves the Due list. The volunteer and the CHW then see only its name, its place and the record of its answer; the earlier health records are no longer sent to their tablets. "
            "An open referral is still followed up, and a danger sign is still acted on: if the family asks for help, help at once. The family may be asked once whether it would now like visits after 12 months, or when a referral brings it back. "
            "<b>Resume visits</b> on the same page records that the family asked to be visited again, and the household returns to the Due list. The Reports count the latest answer of each household and the reasons given (section 10).", P))
A(Spacer(1, 8))
A(Paragraph("3.4 A phone number, and agreeing to messages", H2))
A(Paragraph("When the household agrees at the census, and before the first home visit of a household that has none on record, the Register asks the mother or main caregiver two separate things. "
            "Each answer starts unanswered, and she may say no to either.", P))
A(bullets("<b>A phone number</b>, with her permission, and whose phone it is: her own, shared (with her husband, a relative or a neighbour), no phone, or she prefers not to give a number. "
          "The number is checked against the country's format and kept with the country code (for Kenya, +254). Read it back to her.",
          "<b>How she prefers to be contacted</b> (text, call or either) and <b>in which language</b>.",
          "<b>Whether she agrees to receive messages</b> from the project, by text or recorded voice. If she agrees, whether the messages may mention the pregnancy or the child's health, "
          "or must stay general, because others may read a shared phone."))
A(fig("The phone and message questions, after the answer Yes before the first home visit.", ("phone_q", None), w=105 * mm, maxh=130 * mm))
A(Paragraph("The household's record has a card <b>Phone and messages</b>, showing the answers, with <b>Change</b> (or <b>Ask now</b>). Use it when she gives a new number, has no phone any more, or wants the messages to stop. "
            "She may stop them at any time. A household that declined or stopped visits keeps no number on a volunteer's or a CHW's tablet.", P))
A(Paragraph("3.5 The Contact page: texts and calls", H2))
A(Paragraph("The <b>Contact</b> tab lets a Care Group Volunteer, a CHW, a Supervisor or facility staff text or call a family, with the words ready. Nothing on it is required. A Due list card whose usual next step is a reminder has the button <b>Text or call</b>, which opens this page for that person with the option already chosen (sections 4.1 and 5.1). "
            "The CHW uses it routinely; a Supervisor or facility staff use it now and then, for example when the CHW is sick or on leave, or when there is urgent news such as a test result. "
            "The Register sends nothing itself: <b>Send</b> opens the tablet's messages app with the number and the text filled in, and <b>Call now</b> opens its phone app.", P))
A(steps("Open <b>Contact</b>. Type part of the name of the mother, the child, the head of household or the village, and tap the person.",
        "Under <b>What is it about?</b>, tap one of the options offered. They depend on her current status (table below). <b>Other</b> gives only the number, for your own message or a call without a script.",
        "Tap <b>Text</b> or <b>Call</b>. Text writes the message, starting with her name and yours, in the wording she chose; change anything in [brackets], then tap <b>Send</b>. "
        "Call shows a short script, the number and <b>Call now</b>.",
        "For <b>Ask if referral made</b>, record her answer (she went, going today or tomorrow, not yet, no answer). It is kept on the referral as a follow-up entry, so the CHW and the facility see it. "
        "Other contacts are listed under <b>My recent contacts</b> on that tablet only."))
A(table(["Option", "Offered when"], [
    ["Remind about referral; Ask if referral made", "The woman or child has an open referral."],
    ["Remind about antenatal care", "She is pregnant and has had fewer antenatal visits than expected by now."],
    ["Remind about the tetanus vaccine", "She is 28 weeks pregnant or more, with fewer than 2 tetanus doses recorded."],
    ["Birth plan: give birth at the facility", "Her expected date of delivery is within 4 weeks."],
    ["Ask whether the baby has been born", "More than a week past the expected date, with no birth recorded."],
    ["Check on the newborn", "The baby is under 28 days old."],
    ["Remind about vaccination", "A vaccine is more than two weeks overdue (child under 24 months)."],
    ["Arrange the next home visit", "The next visit is due within a week, or overdue (volunteer and CHW)."],
    ["Ask about missed group session", "She was not at her volunteer's latest group session."],
    ["Ask her to come to the health facility", "Always (CHW, Supervisor, facility staff). Do not give a test result by text."],
    ["Other", "Always."]], [W * .40, W * .60]))
A(Paragraph("The message is written in the language recorded for the family (Kiswahili is a draft), with <b>Show in English</b> beside it, and a warning where a language has no translation yet. When a family has declined messages, <b>Text</b> is greyed out and cannot be used; Call remains. "
            "With Kiswahili chosen as the tablet's language, the options, the call scripts and the phone questions on this page are in Kiswahili (a draft, not yet reviewed).", P))
A(Spacer(1, 4))
A(fig("The Contact page for a woman with an open referral: the options offered (left), and the text asking whether the referral was made (right).", ("contact_opts", None), ("contact_ref", None)))
A(Paragraph("A text is offered only when the family agreed to receive messages; otherwise only <b>Call</b> is offered. A household that asked for visits to stop is contacted only about an open referral or urgent news.", P))
A(Paragraph("<b>My volunteers (CHW only).</b> The second section of the page lists the CHW's own volunteers, with their numbers. The options are: Ask about missed Care Group meeting (when she missed the last one), "
            "Notify her of referral kept, Notify her of referral not made (open for 2 days or more), Ask her to visit a household, Remind her of the next Care Group meeting, and Other. "
            "For a referral or a household, the CHW chooses which one, and the message names it. A volunteer's number is recorded by the CHW on this page (or by the Administrator), and kept on the server with her worker record.", P))
A(fig("A text to a volunteer about a referral not yet made.", ("contact_vol", None), w=100 * mm, maxh=90 * mm))
A(Paragraph("Both features can be switched off by the Administrator in Settings (section 9.5).", P))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 4
A(Paragraph("4. Care Group Volunteer: step by step", H1))
A(Paragraph("A volunteer has nine tabs: <b>Due list</b>, <b>Register</b>, <b>Referrals</b>, <b>Contact</b>, <b>Group session</b>, <b>Counselling pages</b>, <b>Map</b>, <b>My results</b> and <b>Settings</b>.", P))
A(Paragraph("4.1 See who to visit", H2))
A(Paragraph("The <b>Due list</b> opens first. Each card is one woman or child. The coloured labels say why she or he is on the list. Red cards are urgent (for example an open referral or a baby in the first week of life), "
            "amber cards need attention (for example a vaccine that is overdue), and green cards are visits that are due now. The counts at the top right give the number of each. A line above the list reminds the volunteer when this month's group session is not yet recorded.", P))
A(Paragraph("Each card has <b>one blue button: the usual next step</b> for that card. It is <b>Start visit</b> when a home visit is due. For a reminder (a vaccine that is overdue, antenatal care behind schedule, the tetanus vaccine, no birth plan, or a baby not yet recorded as born) it is <b>Text or call</b>, which opens the Contact page with the message ready in the mother's language (section 3.5). A family with no phone number shows <b>See record</b>, with a note to remind her at the next visit. "
            "After a text or call the reminder leaves the list for 14 days, so a family receives no more than two reminders a month. <b>Tap the person's name</b> on a card to open her or his record.", P))
A(fig("A volunteer's Due list.", ("cgv_due", (0, 760)), w=112 * mm))
A(Paragraph("4.2 Make a home visit", H2))
A(steps("Tap <b>Start visit</b> on the card. At the first visit to a household the Register asks for permission first (section 3.2). The form then shows the questions for the stage the woman or child is in, with the number of items and the expected time.",
        "Answer each question by tapping <b>Yes</b> or <b>No</b>, tapping the choices that apply, or setting a number. A number box has a <b>minus</b> and a <b>plus</b> button. For a small count (antenatal contacts, tetanus doses, a pregnant woman's food groups) tap <b>+</b> until the box shows the number: the first tap gives 0, and minus at the lowest value empties the box. A measurement (arm measurement, blood pressure, weight, temperature) can also be typed. A number that is not possible is removed and the allowed range is shown. Questions start unanswered, and each Yes/No question and each list needs an answer before the visit can be saved. Where a list offers several choices (danger signs, vaccines on the card), tap every choice that applies, or <b>None of the above</b>. When every vaccine due by the child's age is already recorded, the form says so and there is nothing to tick.",
        "Some questions appear only when they apply. At a pregnancy visit with at least one antenatal contact, the form asks once for the <b>month of pregnancy at the first contact</b> (from the card), and asks whether her <b>husband or partner</b> went with her to at least one contact. From 9 months the child visit asks whether the father or the mother's partner went to a <b>vaccination visit</b>. When pentavalent 1 or 3 is ticked for a child aged 12 months or more, record from the card whether it was given <b>before the first birthday</b>. When the child was ill in the last 2 weeks, the form asks whether <b>advice or treatment was sought</b> for each illness, and for diarrhoea whether the CHW or a volunteer counselled the family on ORS and zinc.",
        "If you want the CHW to see this household for any reason, tap <b>Ask for CHW support</b>.",
        "Tap <b>Save</b>. The Register then offers the counselling pages that fit this visit (section 6)."))
A(Paragraph("4.3 When there is a danger sign", H2))
A(Paragraph("As soon as a danger sign is tapped, the questions not yet answered are put aside so that nothing slows the referral. Tap <b>Save</b>, tell the family to go to the health facility now, and help them to leave. "
            "The Register creates the referral, asks the CHW for support, and offers no counselling pages: counselling waits for the next visit. "
            "The woman or child stays at the top of the volunteer's and the CHW's Due lists with the label <b>Referral not yet completed</b> until the outcome is recorded.", P))
A(fig("A newborn visit with a danger sign tapped (left), and the child's page after saving (right).", ("visit_danger", (225, 800)), ("after_save", (225, 800)), maxh=105 * mm))
A(Paragraph("4.4 Record the monthly group session", H2))
A(steps("Open <b>Group session</b> and tap <b>Record a group session</b>.", "Enter the date and the lesson or topic taught, and touch each household that came.", "Tap <b>Save the group session</b>. The tab lists the sessions recorded, with the number of households at each."))
A(fig("The Group session tab (left) and the form for a session (right).", ("cgv_meet", (225, 960)), ("cgv_gm", (270, 1260)), maxh=100 * mm))
A(Paragraph("4.5 Follow up a referral", H2))
A(Paragraph("On the <b>Referrals</b> tab, <b>Follow up</b> adds an entry to an open referral: what has happened, every reason the family gives for not going, and what was agreed with the family. The entries are kept as a history. Only the CHW or the Supervisor closes a referral.", P))
A(Paragraph("4.6 Add a household, a pregnancy or a baby", H2))
A(steps("Open <b>Register</b>. It lists your households with the mother and child in each.",
        "To add a newly pregnant woman or a child to a household that is already listed, tap <b>+ Pregnant</b> or <b>+ Child</b> on that household. Save names what is missing: the name, the expected date of delivery (within the next 10 months, or not more than 6 weeks ago), or for a child the sex and a date of birth in the last 24 months.",
        "To add a new household, tap <b>Census: new household</b>, record the location of the house and fill in the form (section 7.2). A household added inside your own Neighbor Group waits for your CHW to confirm it."))
A(Paragraph("To report a death, open the woman or child from the Register, tap <b>Record death</b>, and enter the date and place. The CHW is then asked to visit the family for the verbal autopsy. "
            "Routine visits end when a child reaches 24 months; for a child aged 24 to 59 months who needs attention, tap <b>Ask the CHW to visit this child</b> on the child's page.", P))
A(Paragraph("4.7 See your results", H2))
A(Paragraph("<b>My results</b> shows the share of your monthly home visits that were made, and the percentage of your households following each practice you promote. With about 10 households, one family changes a percentage by about 10 points, "
            "so small differences are not meaningful. Below these, <b>My QIVC scores</b> shows the result of each time your CHW or a supervisor observed your work (section 8).", P))
A(fig("The volunteer's results page (upper part).", ("cgv_dash", (270, 1240)), w=105 * mm, maxh=120 * mm))
A(Paragraph("4.8 Where the tablet is when a visit is saved", H2))
A(Paragraph("A home visit is made at the family's home. While a visit form is open, the tablet notes where it is, and that place is kept with the visit when <b>Save</b> is touched. The tablet notes the place only while a visit form is open; "
            "it does not follow the worker between visits. A line under the Save button says so. This applies to volunteers and CHWs.", P))
A(Paragraph("When Save is touched more than about 100 metres from the household's house, the Register asks <b>Where are you?</b> and the worker chooses what is true.", P))
A(table(["Answer", "When to choose it"], [
    ["I am at the home. The tablet's location is wrong.", "A tablet's location is sometimes wrong, mostly indoors. Choose this only when you are at the home."],
    ["I met her somewhere else.", "Then touch where: market or shop, health facility, group session or meeting, her place of work or the farm, or somewhere else."],
    ["I am entering a visit that I made earlier.", "For a day when the tablet had no charge or was not with you. Enter the day of the visit and the reason. The visit is dated to the day it was made."],
    ["Go back, do not save", "Nothing is saved. The Register counts these, and the count appears in the report."]], [W * .38, W * .62]))
A(Spacer(1, 6))
A(fig("The question when the tablet is far from the house.", ("loc_ask", (0, 720)), w=105 * mm, maxh=100 * mm))
A(Paragraph("The answer is kept with the visit, and the CHW or the supervisor may call on the family to check. <b>A danger sign is never held up by this question:</b> the visit saves at once and the referral is made. "
            "Enter each visit at the visit; weighing, measuring the arm and looking at the home can only be done properly at the home. With the example data the Register does not read the tablet's real location.", P))
A(Spacer(1, 8))

A(Paragraph("4.9 A child who is ill today, and a sick brother or sister", H2))
A(Paragraph("Every child visit asks <b>Is the child ill today?</b>: diarrhoea, cough or difficult breathing, or fever. In this programme volunteers and CHWs do not treat: they assess, refer and counsel.", P))
A(bullets("<b>Cough or difficult breathing.</b> Count the child's breaths for one full minute while the child is calm: tap <b>Count breaths</b> and tap the large button once for each breath, or type the number. A stopwatch on the right of the button shows the time gone in the minute, and the seconds left are counted below it. A count under 10 or over 120 is not kept: count again. The Register shows the result against the cut-off for the child's age: 60 or more a minute under 2 months, 50 or more from 2 to 11 months, 40 or more from 12 to 59 months. Fast breathing is a danger sign: the visit saves at once with an urgent referral.",
          "<b>Diarrhoea.</b> Counsel ORS after each loose stool, more breast milk and fluids, and continued feeding. The Register adds a referral to the health facility for zinc. The form then asks for the signs of dehydration (section 4.11).",
          "<b>Fever.</b> In a malaria area the Register adds a referral for a malaria test the same day. Elsewhere, counsel fluids and light clothing, and going to the facility if the fever lasts more than 2 days or a danger sign appears.",
          "A yellow box on the form gives this advice, and the counselling pages for the illness follow the visit. A volunteer also tells her CHW about the child the same day."))
A(fig("A child ill today: the breath count, and the advice on the form.", ("sick_visit", None), w=110 * mm, maxh=110 * mm))
A(Paragraph("Every home visit also asks <b>Is any other child under five in this household ill today?</b> The household's page lists its children under five: enrolled children, children aged 2 to 4 listed at the census, and a button to add another child aged 2 to 4. When the answer was Yes, the card is outlined in red. "
            "Tap <b>Sick child check</b> for the child. The check asks about illness today and danger signs, and counts breaths for a cough. It is not a home visit: it does not change the monthly schedule. A child added for a check is not enrolled for home visits and is left out of the indicators, the model and the mortality figures, but a referral made for the child appears on the Due list until it is completed.", P))
A(fig("The household's children under five, after the family said another child is ill.", ("sib_card", None), w=120 * mm, maxh=50 * mm))
A(Spacer(1, 8))

A(Paragraph("4.10 My own check", H2))
A(Paragraph("A volunteer is one of the women of her Neighbor Group, and her own household is one of those she visits. For her own pregnancy, and for her own children under two, there is no one else to ask. "
            "For these the monthly home visit becomes <b>My own check</b>: the same questions, worded for her, which she answers for herself. The Register knows which woman she is from the day the Administrator recorded her as the volunteer of her group (section 7.5).", P))
A(steps("On the Due list, her own record carries the label <b>My own record</b> and her own child the label <b>My own child</b>. Tap <b>My own check</b> on the card.",
        "Answer each question for yourself or your child. The questions about the mother are worded for her, for example <b>I use a modern family planning method</b>. The permission card, the question about messages, the note about where the tablet is and the project's survey question are left out.",
        "<b>One thing I will do this month</b> is optional: one line, in your own words. The Register shows it back at your next own check.",
        "Tap <b>Save my check</b>. No counselling pages follow. The record then shows the date of <b>My next own check</b>."))
A(Paragraph("With a danger sign the Register tells her to go to the health facility now. It saves a referral and asks the CHW to visit; she should not wait for the CHW. <b>Ask my CHW to visit me</b>, at the end of the form, asks for a visit at any time. "
            "A sick child check of her own child is saved in the same way, with no location record. Other women and children who live in her household are visited in the usual way. Her CHW sees every own check (section 5.9).", P))
A(fig("Her own child on the Due list (left), and the own check form with most questions hidden (right).", ("own_due", None), ("own_form", None), maxh=95 * mm))
A(Spacer(1, 8))

A(Paragraph("4.11 Swelling, dehydration, food groups, and a new pregnancy", H2))
A(Paragraph("A child's visit has four items that help to find a child or a mother in danger early. Volunteers and CHWs both use them.", P))
A(bullets("<b>Swelling of both feet.</b> Under <b>Child danger signs</b> a line says how to test: press a thumb on the top of each foot for three seconds, and tick the sign if a dent stays on <b>both</b> feet. This swelling is a sign of severe malnutrition even when the arm measurement is normal, and the child goes to the health facility the same day.",
          "<b>Signs of dehydration.</b> When <b>Diarrhoea</b> is ticked under ill today, the form asks for two signs. <b>Sunken eyes:</b> ask the mother whether the eyes look different from usual. <b>Skin pinch goes back slowly:</b> pinch the skin of the belly between thumb and finger, let go, and watch whether it goes back at once or slowly. Either sign counts as a danger sign: the visit makes a referral, and the form says to give ORS in small sips now and on the way to the health facility. The question is also part of the sick child check and the CHW's follow-up visit.",
          "<b>Food groups.</b> From 9 months the form lists the eight food groups with examples: breast milk; grains, roots, tubers or plantain; beans, peas, lentils, groundnuts or seeds; milk, yoghurt or cheese; meat, fish, chicken or liver; eggs; orange fruits and vegetables or dark green leaves; and other fruits and vegetables. Go through yesterday with the mother and tick each group the child ate from, or <b>None of the above</b>. The Register counts the ticks and shows the result: five or more of the eight is enough variety. With fewer than five, the page <b>Many kinds of food each day</b> is offered after the visit.",
          "<b>Is the mother pregnant again?</b> Asked from the 14-week stage, in private, with the answers Yes, No and Not sure. It is not asked while the mother has a pregnancy on the Register, nor again within 25 days of an answer for the same mother. With <b>Not sure</b>, advise a pregnancy test at the health facility; the Register asks again at the next visit."))
A(fig("The signs of dehydration, shown when Diarrhoea is ticked (left), and the food groups with the count (right).", ("q_dehy", None), ("q_fg", None), maxh=100 * mm))
A(Paragraph("When the mother answers <b>Yes</b>, her pregnancy is registered after the visit is saved:", P))
A(steps("The child's record shows a yellow box, <b>The mother said she is pregnant again</b>, and the child's card on the Due list carries the label <b>Mother says she is pregnant: register the pregnancy</b>.",
        "Tap <b>Register her pregnancy</b>. The form opens with her name filled in. Check her name and age, and enter the expected date of delivery and her antenatal contacts so far.",
        "Tap <b>Save</b>. The Register opens her record as a pregnant woman, with <b>Start visit</b> for her first pregnancy visit. It keeps the link to her earlier record, so her children stay with her."))
A(Paragraph("The label stays until the pregnancy is registered, for up to 120 days. A volunteer's own check asks the same question as <b>Am I pregnant again?</b>, and her new pregnancy becomes one of her own records (section 4.10).", P))
A(fig("The child's record after the mother said she is pregnant again.", ("preg_card", None), w=120 * mm, maxh=60 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 5
A(Paragraph("5. Community Health Worker: step by step", H1))
A(Paragraph("The CHW has ten tabs: <b>Due list</b>, <b>Register</b>, <b>Referrals</b>, <b>Contact</b>, <b>Meetings</b>, <b>Counselling pages</b>, <b>Map</b>, <b>QIVC</b>, <b>My results</b> and <b>Settings</b>. Her lists cover all households of her Care Group.", P))
A(Paragraph("5.1 The Due list", H2))
A(Paragraph("The CHW's Due list contains her 10 scheduled visits, every open referral and request for support from her volunteers, follow-up visits after a referral, and any death that still needs a verbal autopsy. "
            "Below these come <b>Priority supervision visits</b> (which volunteer to observe next, section 8) and other home visits due. A line above the list reminds the CHW while the month's Care Group meetings are not yet recorded.", P))
A(Paragraph("As for the volunteer, each card has one blue button, the usual next step. A child with no vaccine yet comes first, then a scheduled visit, then the other flags:", P))
A(KeepTogether([table(["On the card", "The button", "What it opens"], [
    ["A scheduled visit is due", "Start visit: (the visit's name)", "The visit form (section 5.2)"],
    ["Child with no vaccine yet", "Visit: find out why no vaccines yet", "The vaccines on the card, the reason (card lost, never taken, the family is opposed, too far, time or cost, the child was ill, another reason), what was agreed, and advice for that reason"],
    ["Referral not yet completed", "Follow up the referral", "The follow-up entry (section 5.4)"],
    ["Follow-up date given by the facility", "Follow-up visit after referral", "Danger signs, whether she or he is better, the same or worse (worse is a danger sign), and whether the treatment is being taken"],
    ["The volunteer asked for support", "Follow-up visit: the volunteer asked", "The general follow-up visit"],
    ["High blood pressure", "Follow-up visit: recheck blood pressure", "Danger signs, blood pressure, and whether she went to the facility"],
    ["Small baby", "Follow-up visit: small baby", "Danger signs, weight, warmth and breastfeeding"],
    ["Low arm measurement (MUAC)", "Follow-up visit: arm measurement", "Danger signs, MUAC and food groups"],
    ["Vaccine overdue, antenatal care, tetanus, birth plan, baby not recorded as born", "Text or call", "The Contact page with the message ready (section 3.5)"]], [50 * mm, 50 * mm, 65 * mm])]))
A(Paragraph("A flag leaves the list for a time once its step is done: 7 days after a blood pressure follow-up, 30 days after a visit to a child with no vaccine, 14 days after an arm measurement follow-up, 4 days after a visit to a small baby, and 14 days after a text or call. Tap the person's name on a card to open the record.", P))
A(fig("A CHW's Due list.", ("chw_due", (0, 760)), w=112 * mm))
A(Paragraph("5.2 Make a scheduled visit", H2))
A(steps("Tap <b>Start visit</b>. The CHW's form includes measurements at some visits: weight, temperature and breathing rate for a newborn or a sick child, and blood pressure for a woman.",
        "Copy the vaccines from the child's card by tapping each one that has been given.", "Tap <b>Save</b>. A danger sign creates a referral, as for the volunteer, and the counselling pages follow a visit without a danger sign."))
A(Paragraph("The CHW's child visits carry the same four items as the volunteer's: the test for swelling of both feet, the signs of dehydration, the food groups ticked one by one, and the question on a new pregnancy (section 4.11).", P))
A(Paragraph("<b>Start visit</b> appears when a scheduled visit falls due. At other times the person's page shows the date of the next visit, and <b>Follow-up visit</b> records an unscheduled visit, for example to a sick child. A CHW visit also clears the volunteer's request for support. The follow-up visit asks whether the child is ill today, as in section 4.9; where CHWs treat sick children (a switch in Settings, section 9.4), it also asks what treatment was given.", P))
A(fig("The CHW's form for a newborn visit.", ("chw_visit", (225, 1420)), w=100 * mm, maxh=125 * mm))
A(Paragraph("5.3 Record a birth", H2))
A(steps("Open the pregnant woman from the <b>Register</b> or the <b>Due list</b> and tap <b>Record birth</b>.",
        "Enter the date, the outcome, the place, whether a skilled attendant was present, the baby's name and sex, the birth weight if known, and the questions on care at birth. Every question except the name and the birth weight needs an answer: Save lists any that are not yet answered.",
        "Tap <b>Save</b>. The baby is added to the Register and the newborn visits (day 1-2, day 3, day 7) appear on the Due list at once."))
A(fig("A pregnant woman's page (left) and the birth record (right).", ("person_preg", (270, 760)), ("birth", (270, 1100)), maxh=105 * mm))
A(Paragraph("5.4 Manage referrals", H2))
A(Paragraph("A danger sign at a visit makes a referral by itself. To refer at another time, open the person's record and tap <b>Refer to health facility</b>: tick every reason (the danger signs for that person, or <b>Another reason</b>, which you write) and tap <b>Save the referral</b>. Cancel makes no referral. A person who already has an open referral is not referred a second time.", P))
A(fig("Referring from a person's record: the reason is asked first.", ("refer", None), w=105 * mm, maxh=95 * mm))
A(steps("Open <b>Referrals</b>. Each referral shows its reason, its status and its history.",
        "Tap <b>Follow up</b> to record what has happened, the family's reasons for not going and what was agreed. Tap <b>Confirm arrival at facility</b> when you know the family reached the facility. If that was tapped by mistake, tap <b>Undo: not arrived yet</b> on the same card.",
        "When the family returns, tap <b>Record counter-referral</b> and enter the diagnosis, the treatment and instructions (both are needed), and the date for a follow-up home visit. The follow-up then appears on your Due list on that date.",
        "A referral that will not be completed is closed as <b>Declined</b> (the family has decided not to go) or <b>Seen elsewhere</b> (the family reports care at another facility). A new danger sign always creates a new referral."))
A(fig("The CHW's Referrals tab.", ("chw_refs", (225, 1010)), w=105 * mm, maxh=110 * mm))
A(Paragraph("5.5 Record a death and carry out the verbal autopsy", H2))
A(Paragraph("A death recorded by a volunteer appears on the CHW's Due list as needing a verbal autopsy. The CHW can also record a death from the person's page with <b>Record death</b>. "
            "Visit the family when they are ready, offer condolences, and explain that the questions help to prevent other deaths.", P))
A(steps("Enter today's date and the date of death. A family that does not know the date can answer <b>Unknown, but within the last week</b> or <b>Unknown, but more than a week ago</b>.",
        "Enter the place of death, who answered and their relationship to the person who died, and write what happened from the first sign of illness until the death, in the family's words.",
        "Answer each delay: in recognising the problem, in deciding to seek care, in reaching a health facility, and in receiving care at the facility; then the question on home care or follow-up after treatment.",
        "Choose the suspected cause and tap <b>Save</b>. Nothing is recorded by default: Save marks in red each question that still needs an answer."))
A(fig("The death record and verbal autopsy form (upper part).", ("death", (270, 1240)), w=100 * mm, maxh=120 * mm))
A(Paragraph("5.6 Record Care Group meetings", H2))
A(steps("Open <b>Meetings</b> and tap <b>Record a Care Group meeting</b>.", "Enter the date and the lesson or topic covered, and touch each volunteer who was present.", "Tap <b>Save the meeting</b>."))
A(Paragraph("Two meetings are expected each month. The Meetings tab also shows, for each volunteer, the meetings she attended and the group sessions she held.", P))
A(fig("The CHW's Meetings tab (left) and the form for a meeting (right).", ("chw_meet", (225, 1240)), ("chw_gm", (270, 1340)), maxh=110 * mm))
A(Paragraph("5.7 See your results", H2))
A(Paragraph("<b>My results</b> shows the percentage of scheduled visits made on time, the modelled lives saved for the Care Group area, and current coverage of each intervention in the model beside its baseline. "
            "These figures combine the CHW's visits and her volunteers' visits. "
            "Below them, <b>Where my volunteers' visits were recorded</b> shows, for the last 90 days, how many of each volunteer's visits were saved at the home and how many elsewhere, with a list of households for spot checks (section 8.2).", P))
A(fig("The CHW's results page (upper part).", ("chw_dash", (270, 1560)), w=100 * mm, maxh=125 * mm))
A(Spacer(1, 8))

A(Paragraph("5.8 A person's record: RHV and History", H2))
A(Paragraph("A person's record opens from the Register, from the name on a Due list card, or (for facility staff) from the Patients page. Below the vaccines it has two tables.", P))
A(bullets("<b>RHV</b> (Routine Home Visits; tap the <b>i</b> for the explanation) lists the CHW's scheduled visits with the due date and the status in words: <b>Done</b> with the date, <b>Missed</b> (the time for the visit passed and none was recorded), <b>Overdue</b> (the due date has passed and the visit can still be made), <b>Due now</b>, or <b>Not yet due</b>. A volunteer sees her own monthly visits.",
          "<b>History</b> lists every home visit by the volunteer and the CHW, newest first, with who made it and what was found: danger signs, illness that day, a low arm measurement, blood pressure, why a child has had no vaccine and what was agreed, progress after a referral, and a request for CHW support. Each referral is in the same list, with its status and diagnosis. Volunteers do not see History."))
A(fig("A child's record: the RHV table and the upper part of the History.", ("record", (0, 760)), w=118 * mm, maxh=100 * mm))
A(Spacer(1, 8))

A(Paragraph("5.9 Your volunteers' own checks", H2))
A(Paragraph("Each volunteer answers the monthly visit for herself: for her own pregnancy, and for her own children under two (section 4.10). No one else is present, so the CHW is the second pair of eyes. "
            "The CHW's ten scheduled visits to such a volunteer go on as before. On the <b>QIVC</b> tab, the card <b>Volunteers' own checks</b> lists each volunteer who has a pregnancy or a child under two of her own, with the date of her last own check and a <b>See record</b> button. "
            "The same card is on the Due list, under the supervision visits, with only the own checks that need the CHW.", P))
A(table(["Label on the card", "What it means, and what to do"], [
    ["Own check late", "The check is more than 14 days past its date. Ask her about it at the next Care Group meeting, or call her."],
    ["Danger sign at her own check", "She ticked a danger sign for herself or her child. A referral is on record: follow it as any referral."],
    ["She asked for a visit", "She touched Ask my CHW to visit me. Visit her."],
    ["Low MUAC, measured by herself: measure again", "She measured her own child's arm below 12.5 cm. A mother measuring her own child can misread the tape. Visit soon and measure the arm yourself."],
    ["Referral not yet completed", "A referral for her or her child is still open."]], [W * .36, W * .64]))
A(Spacer(1, 6))
A(fig("The card Volunteers' own checks on the CHW's QIVC tab (first rows).", ("own_card", None), w=112 * mm, maxh=110 * mm))
A(Paragraph("On the record of a volunteer's own child or pregnancy, the CHW sees the label <b>A volunteer's own record</b>, and History marks each of her checks with the words <b>own check</b>. "
            "An own check counts as the volunteer's monthly visit, and its answers are counted in the practices with those of her other households. It has no location record, so it is left out of the tables of where visits were recorded (section 8.2). "
            "In Reports, section 4, the table <b>Volunteers' own checks</b> gives the number saved in the period, the arm measurements that mothers took themselves, and the volunteers whose own check is late.", P))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 6
A(Paragraph("6. Counselling pages", H1))
A(Paragraph("The Register has 30 counselling pages in four groups: pregnancy, newborn, child and household. Each page has a picture, an opening question, the messages to explain and a commitment to ask for. "
            "The pictures were drawn for this Register and show one family in one village, with the husband, the mother-in-law, the father-in-law or a neighbour taking part. "
            "The last points on each page speak to what other families do and approve of, and to the mother's confidence that she can do it. <b>All pages are drafts for review: not yet pre-tested or clinically reviewed.</b>", P))
A(fig("The Counselling pages tab.", ("pages", (270, 1060)), w=118 * mm, maxh=100 * mm))
A(Paragraph("6.1 After a home visit", H2))
A(Paragraph("When a visit without a danger sign is saved, the Register offers up to four pages, one at a time, in this order.", P))
A(bullets("<b>From today's answers.</b> Pages for the practices where an answer showed a problem, for example a No to iron tablets or a vaccine still due. Breastfeeding, first foods and family planning come first when a visit finds many problems.",
          "<b>From the illness today.</b> When the child is ill today, the pages on diarrhoea, cough and fever open for that illness.",
          "<b>Looking ahead.</b> Pages for what the family will need before the next visits, by the stage of the pregnancy or the age of the child: for example newborn care in the last eight weeks of pregnancy, and first foods, safe water and handwashing before six months. "
          "Whoever visits in that period, CHW or volunteer, is offered the page; once either has recorded it as counselled, it is not offered again in that period. A follow-up visit to a sick woman or child keeps to the illness."))
A(steps("Show the picture and ask <b>What do you see in this picture?</b> and the page's own question.", "Explain the messages. Ask for the commitment, ask what could make it difficult, and help the family to find a way. Praise what they already do well.",
        "Record what happened: <b>Counselled: the family agreed to try</b>, <b>Counselled: no agreement yet</b>, or <b>Not counselled today</b>. Then tap <b>Next page</b> or <b>Finish</b>."))
A(fig("A looking-ahead page offered after a visit (left), and the answer recorded for the page (right).", ("counsel", (270, 1010)), ("counsel", (1010, 1830)), maxh=125 * mm))
A(Paragraph("The page <b>Fathers at antenatal care and vaccinations</b> (build 0.50) opens when the husband or partner did not go to antenatal care or to a vaccination visit, and is offered ahead in early pregnancy and before the first vaccinations.", P))
A(fig("The page on fathers at antenatal care and vaccinations.", ("page_partner", None), w=100 * mm, maxh=95 * mm))
A(Paragraph("Any page can also be opened from the <b>Counselling pages</b> tab, for a home visit, a Care Group meeting, a group session or a talk at the health facility.", P))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 7
A(Paragraph("7. Census, map and Neighbor Groups", H1))
A(Paragraph("7.1 The census pair", H2))
A(Paragraph("A census pair signs in to its own green screens with four tabs: <b>Census</b>, <b>Call-backs</b>, <b>Census map</b> and <b>Settings</b>. The pair visits every house in its block, one after another.", P))
A(steps("Tap <b>Start a new household</b>. Stand at the door, tap <b>Record the location of this house</b>, and describe how to find the house so that another worker could find it.",
        "Under <b>At the door</b>, tap what you found: an adult is home and can talk; an adult is home but cannot talk now; the only adult home is too ill, or unable to answer; no language in common; only children are home; nobody home; they refuse; or vacant, or not a home.",
        "Where an adult can talk, explain the programme and record the household's answer (section 3.1). For Yes or Census only, the census form follows (section 7.2).",
        "Tap <b>Save</b>. Houses to visit again are listed on the <b>Call-backs</b> tab."))
A(fig("The census pair's first screen (left) and the steps at a door (right).", ("cz_home", (0, 780)), ("cz_door", (0, 1050)), maxh=115 * mm))
A(Paragraph("7.2 The census form", H2))
A(steps("Enter the village, the head of household, the number of people of all ages, the number of women aged 15 to 49, and whether the health facility is more than 1 hour away.",
        "Tap <b>+ Pregnant</b> or <b>+ Child</b> for each pregnant woman and each child under 24 months, and answer the short risk questions for each. When a KPC survey is planned, children aged 24 to 59 months are also listed.",
        "In <b>Births and deaths in the last 5 years</b>, enter the number of children born alive, the number of stillbirths and the number of women who died in pregnancy, childbirth or within 6 weeks after, and add each child born alive who died.",
        "Tap <b>Save</b>."))
A(Paragraph("A CHW or a volunteer who adds a household later uses the same form from <b>Register</b>, <b>Census: new household</b>.", P))
A(fig("The census form as a volunteer or CHW sees it (upper part).", ("census", (270, 1320)), w=100 * mm, maxh=120 * mm))
A(Paragraph("7.3 KPC survey interviews", H2))
A(Paragraph("When the Administrator turns the KPC survey on, the census pairs interview a sample of households: at the baseline, households chosen at intervals during the census; in later rounds, households drawn at random from the Register, "
            "listed for the pair under <b>KPC interviews to do</b> with the landmark and a link that opens the location in a map app. One interview covers one child chosen at random in each age group (0 to 23 months and 24 to 59 months) and the household. "
            "KPC interviews are recorded by census pairs only. CHWs and volunteers never receive them, so that the survey stays independent of the workers whose results it checks. A household that answered Census only or No is not drawn.", P))
A(Paragraph("Since build 0.48 the interview also asks the month of the first antenatal contact, whether the husband or partner went to antenatal care and to a vaccination visit, whether pentavalent 1 and 3 were given before the first birthday (from the card), and, for diarrhoea and fever, whether advice or treatment was sought and who counselled the family. Fever is asked in every area.", P))
A(Paragraph("7.4 The map", H2))
A(Paragraph("Every worker has a map of the households in her scope, drawn on buildings, roads and landmarks. Tap a square to see whose house it is and how to find it. Drag to move the map; pinch, or use + and -, to zoom. <b>Map</b> on a household's card in the Register opens the map on that house, with <b>Back to the list</b> to return to the same place in the Register. "
            "The red line is the boundary of the project area; each coloured boundary is one Care Group area, and the dashed outlines inside it are its Neighbor Groups.", P))
A(fig("A CHW's Household map.", ("chw_map", (270, 1290)), w=112 * mm, maxh=115 * mm))
A(Paragraph("<b>Add a landmark</b> records the place where the worker is standing, with a name and a kind (clinic, school, church, mosque, market, water point, meeting site or other). "
            "A CHW adds one within 500 m of a household of her Care Group, and a volunteer within 500 m of one of her own households. A landmark is seen by the worker who added it, by those above her, and by the workers below her.", P))
A(Paragraph("7.5 Boundary, Neighbor Groups and Care Group areas", H2))
A(Paragraph("<b>Boundary.</b> On the Census map the Supervisor or the Administrator taps <b>Change the boundary</b> and marks points along the edge of the area where the programme works, by GPS while walking it (<b>Mark a point where I am standing</b>) or by touching the map. "
            "Once the boundary is closed, a census pair that records a house more than 15 m outside it is told to check with the supervisor, and the Census map lists households outside the boundary and counts buildings inside it with no census record.", P))
A(Paragraph("<b>Neighbor Groups.</b> A Neighbor Group is the set of neighbouring households that one volunteer serves. A Care Group area is the set of Neighbor Groups served by one CHW. The targets are 10 households with a pregnant woman or a child under 24 months in each Neighbor Group, "
            "and 12 Neighbor Groups in each Care Group area; both can be changed in Settings. On the <b>Neighbor Groups</b> tab the Administrator has the Register propose the groups from the census locations, moves single households where needed, and fixes the groups; "
            "then divides them into Care Group areas and fixes those; then records the volunteer of each group. A household added later inside a volunteer's group waits for her CHW to confirm it; one outside every group goes to the Administrator to place.", P))
A(fig("The Administrator's Neighbor Groups tab (upper part).", ("adm_ngs", (270, 1320)), w=112 * mm, maxh=110 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 8
A(Paragraph("8. Supervisor and health facility staff", H1))
A(Paragraph("8.1 QIVC: observing the quality of work", H2))
A(Paragraph("A QIVC (Quality Improvement and Verification Checklist) is a list of the steps of a home visit or of a group session. The observer marks each step as done or not done; the score is the share of steps done among those that applied. "
            "Two checklists are built in: one for a group session or Care Group meeting, and one for a home visit, which includes correct use of the visit form. A CHW observes her own volunteers; the Supervisor observes CHWs and volunteers.", P))
A(Paragraph("The Due list says whom to observe next. For the Supervisor: one home-visit QIVC and one Care Group meeting QIVC for each CHW every 3 months. A CHW who scored below 80% is observed again on the same checklist after 4 weeks, before the others. "
            "Workers never observed are offered first. For the CHW: one home-visit QIVC and one group-session QIVC for each volunteer every 6 months.", P))
A(steps("Tap <b>Observe</b> on the Due list, or open <b>QIVC</b> and tap <b>New QIVC</b>.", "Choose the worker observed, what was observed and the date. Watch the whole visit or session without interrupting, then mark each step.",
        "Save, and discuss the result with the worker: first what she did well, then one or two steps to improve. The worker sees her scores under <b>My results</b>."))
A(fig("The Supervisor's Due list (left) and the start of a new QIVC (right).", ("sup_due", (225, 900)), ("qnew", (225, 760)), maxh=95 * mm))
A(Paragraph("The Supervisor also has <b>Referrals</b> (she can close a referral as declined or as seen elsewhere), <b>Contact</b> (section 3.5), <b>Reports</b> (read only), <b>Counselling pages</b> and the <b>Census map</b>, where she sets the boundary. "
            "Where the Administrator has linked CHWs to a Supervisor, she receives only the records of those CHWs and their volunteers.", P))
A(Paragraph("8.2 Checking where visits were recorded", H2))
A(Paragraph("A worker who falls behind could enter visits without going to the household. The section <b>Where visits were recorded</b> on the Reports page (Supervisor and Administrator), and on the CHW's My results page for her own volunteers, helps to find this. "
            "Facility staff do not see it. With all areas chosen there is one row for each Care Group; choose one area to see one row for each worker.", P))
A(table(["Column", "Meaning"], [
    ["At the home", "The tablet was within the set distance of the household's house."],
    ["Met elsewhere", "The worker answered that she met the mother somewhere else."],
    ["Tablet far from the home", "The worker answered that she was at the home although the tablet was far from it; or a danger sign visit was saved far from the house, where the question is not asked."],
    ["Entered later", "The worker answered that she was entering a visit made on an earlier day."],
    ["No reading, or an uncertain one", "The tablet gave no location (switched off, or permission refused), or one too imprecise to judge (worse than 50 metres). Many of these for one worker deserve a question."],
    ["Not saved after the question", "The worker touched Go back, do not save."],
    ["Same place, 3 or more households", "Visits to three or more different households saved from one place that is far from each of them. This is the clearest sign of visits entered from one spot."],
    ["Form open under 1 minute", "The visit was saved less than a minute after the form was opened."]], [W * .30, W * .70]))
A(Spacer(1, 6))
A(fig("Where visits were recorded, for one Care Group in the example data.", ("adm_rep1", (LOCY[0] - 10, min(LOCY[1] - 5, LOCY[0] + 1150))), w=112 * mm, maxh=100 * mm))
A(Paragraph("<b>Households for a spot check</b> lists the visits that most need a check, with the reason for each, and then two visits recorded at the home for each worker, chosen by a fixed rule each month. "
            "The supervisor or the CHW calls on some of these families and asks, without accusation, when they were last visited, where, and what was done. The random visits are included so that a check is not a sign of suspicion. "
            "<b>Use the list for spot checks, not as proof.</b> A tablet's location can be wrong, and a mother is sometimes met at the market or the facility. The record also has limits in the other direction: "
            "a location can be falsified on some tablets, and a worker at the house can still invent answers. The KPC survey (section 7.3) is the independent check on what the home-visit records say.", P))
A(Paragraph("8.3 Health facility staff", H2))
A(Paragraph("Facility staff have six tabs: <b>Referrals</b>, <b>Patients</b>, <b>Contact</b>, <b>Census map</b>, <b>Reports</b> and <b>Settings</b>. When a referred woman or child arrives, tap <b>Confirm arrival at facility</b> (<b>Undo: not arrived yet</b> takes back a wrong tap). "
            "After the consultation, tap <b>Record counter-referral</b> and enter the diagnosis, the treatment and instructions (both are needed), and the date for the follow-up home visit, which then appears on the CHW's Due list.", P))
A(Paragraph("<b>Patients</b> lists the pregnant women and the children under five in the area, those with an open referral first, with the village, the head of household, the volunteer and the CHW, and the date of the last home visit. Search by name, village, the name of the volunteer or CHW, or a phone number; the buttons above the list show only pregnant women, children under 24 months, or open referrals. "
            "Tap a name to open the record (section 5.8): the vaccines, the routine home visits and the History of what the volunteer and the CHW found. Facility staff read the record but do not change it, except the family's phone number and answer about messages (<b>Change</b> on the phone card).", P))
A(fig("The facility's Patients page.", ("fac_pts", (225, 1000)), w=112 * mm, maxh=95 * mm))
A(fig("The facility's Referrals tab (left) and the counter-referral form (right).", ("fac_refs", (225, 900)), ("counter", (270, 720)), maxh=95 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 9
A(Paragraph("9. Administrator: step by step", H1))
A(Paragraph("9.1 First-time setup", H2))
A(Paragraph("The database is set up once by running the file <font face='Courier'>server/setup.sql</font>, and then each <font face='Courier'>server/update-*.sql</font> file in order, in the Supabase SQL editor (Supabase is the hosted database service the Register uses). After that:", P))
A(steps("Open the Register and tap <b>First-time setup (administrator only)</b>.", "Enter your name, a sign-in name and a PIN of 6 or more digits, twice. Tap <b>Save</b>.",
        "This creates the administrator account. It works once only."))
A(Paragraph("9.2 Add workers", H2))
A(steps("Open <b>Workers</b>.", "Under <b>Add a CHW</b>, enter the CHW's name, village, a sign-in name and a PIN. Each CHW starts a new Care Group.",
        "Under <b>Add a Care Group Volunteer</b>, enter her name and village, choose her CHW, and give her a sign-in name and PIN.",
        "Under <b>Supervisors, facility staff and census pairs</b>, add those accounts, and a Translator where one is needed. A CHW can be linked to her Supervisor and to her health facility, which then receive only her records.",
        "Give each worker her sign-in name and PIN in person. Sign-in names must be unique. A forgotten PIN is replaced on the same page."))
A(Paragraph("The Workers page shows when each worker's tablet last connected.", P))
A(fig("The Workers page: one Care Group (left) and the forms for adding workers (right).", ("adm_staff", (340, 915)), ("adm_staff", (4880, 5840)), maxh=110 * mm))
A(Paragraph("9.3 The Administrator's tabs", H2))
A(table(["Tab", "Contents"], [
    ["Overview", "Lives saved to date (modelled, and measured from deaths recorded), cost for each life saved, households, visits on time, open referrals, measured mortality, baseline mortality from the census, delays found in verbal autopsies, and a row for each CHW area with the date her tablet last connected."],
    ["Reports", "Reports for a chosen period and area, with printing and downloads (section 10)."],
    ["QIVC", "Scores from observations of each CHW and volunteer, by Care Group (section 8)."],
    ["Indicators", "Every coverage indicator, cumulative, with numerator and denominator."],
    ["Model", "The lives-saved calculation: each intervention with its baseline coverage, current coverage and lives saved; the settings (baseline mortality, effect sizes, causes of death); the project's start date and direct costs for each project year, for the cost of each life saved; and a check of the model against a published result."],
    ["Register", "All households, with search."], ["Referrals", "All referrals and their status."],
    ["Census map", "All households, landmarks, the boundary of the project area, and the choice of the map area (section 7)."],
    ["Neighbor Groups", "Neighbor Groups and Care Group areas (section 7.5)."],
    ["Counselling pages", "The 30 pages (section 6)."], ["Workers", "All accounts (section 9.2)."],
    ["Translations", "Kiswahili and other languages (section 9.6)."],
    ["Settings", "Area settings, visit and immunization schedules, DHIS2 codes, KPC survey, pulse surveys, the size of Neighbor Groups and Care Groups, and export of this tablet's records."]], [W * .20, W * .80]))
A(Spacer(1, 6))
A(fig("The Administrator's Overview page with the example data (upper part).", ("adm_admin", (270, 1100)), w=112 * mm, maxh=105 * mm))
A(Paragraph("<b>Project costs.</b> On the Model tab, the card <b>Project direct costs</b> holds the project's start date (empty means the date of the first registration) and its direct costs for each project year: the budget while a year is under way, then what was spent. Each year's cost is spread evenly over its 12 months.", P))
A(fig("Project direct costs on the Model tab.", ("cost_set", None), w=110 * mm, maxh=70 * mm))
A(Paragraph("9.4 Area settings", H2))
A(Paragraph("Four switches on the <b>Settings</b> tab fit the Register to the programme area. They are saved with the programme's settings and reach the workers' tablets at their next sync. An <b>i</b> beside a setting explains it.", P))
A(bullets("<b>Malaria-endemic area.</b> When this is off, the questions on treated nets and on malaria testing for fever are not asked, their counselling pages are not offered, and nets are left out of the lives-saved model.",
          "<b>CHWs treat sick children</b> (community case management). Off by default. Leave it off unless CHWs are trained, supplied and supervised to treat diarrhoea, pneumonia and malaria at home. When it is on, a CHW's visit adds no referral for diarrhoea or fever, and her follow-up visit asks what treatment was given. Volunteers always refer.",
          "<b>Malaria vaccine.</b> Adds the malaria vaccine doses to the immunization schedule. Check the dose ages against the national schedule before use.",
          "<b>Yellow fever vaccine.</b> Adds the yellow fever dose at 9 months."))
A(Paragraph("Under <b>Where visits are recorded</b> the Administrator sets the distance, in metres, beyond which a worker is asked where she is (section 4.8). The default is 100. The accuracy that the tablet reports for its own reading and for the census reading of the house is added to this number, "
            "and a reading less precise than 50 metres is never questioned. Use a larger number where compounds or farms are large. Tell every worker that the place of each visit is recorded.", P))
A(fig("The area settings.", ("adm_set", (480, 850)), w=112 * mm))
A(Paragraph("9.5 Phone numbers, the Contact page, KPC survey and pulse surveys", H2))
A(Paragraph("<b>Phone numbers and contact.</b> Each country decides whether to use these. <b>Ask for phone numbers</b>: off means no phone questions anywhere, and the Contact page is off too; numbers already recorded are kept but not shown. "
            "<b>Contact page (texts and calls)</b>: off means no Contact tab, and the phone question asks only for the number. If the Contact page is switched on after the census has started, families already asked were not asked about messages: the next home visit by the volunteer or the CHW shows a short card asking them.", P))
A(fig("The Phone numbers and contact switches in Settings.", ("set_phone", None), w=105 * mm, maxh=70 * mm))
A(Paragraph("<b>KPC survey.</b> In Settings the Administrator turns the baseline KPC on for the census, and enters up to four planned dates for later rounds. From 14 days before a date, the Overview shows a reminder; <b>Draw the sample</b> then chooses households at random from the Register and shares them among the census pairs. "
            "The KPC report compares each round with the figures from home-visit records (section 10).", P))
A(Paragraph("<b>Pulse surveys.</b> With pulse surveys enabled, the Administrator writes one question with two to four answers and its first and last day. The CHW or volunteer asks it once in each household visited, after the danger signs, and never when a danger sign is found. "
            "The Register adds a last choice, \"Not asked, or declined to answer\". A tablet receives the question at its next sync, so send a question out two to three weeks before its first day where tablets connect only now and then. Results appear on the Reports page.", P))
A(fig("Pulse surveys in Settings.", ("adm_set", (5090, 5850)), w=112 * mm, maxh=95 * mm))
A(Paragraph("9.6 Translations", H2))
A(Paragraph("The Translator and the Administrator have a <b>Translations</b> tab. Two sets of text can be translated: the buttons, menus and questions of the forms, and the counselling pages. Each language has an On/Off switch for each set and a Reviewed switch. "
            "While a set is Off, only the Translator and the Administrator see the translation, to check it. Until a person who speaks the language from childhood has reviewed every line, the counselling pages carry the label \"draft translation, not yet reviewed by a native speaker\". "
            "A change is saved when the box is left, is kept on the server with the name of the person and the date, and reaches every tablet of the programme at its next sync. An emptied box brings back the built-in text. "
            "A language that is not built in is added by typing its name. Reports, the Model and Indicators pages, the census form and the Administrator's pages stay in English.", P))
A(fig("The Translations tab.", ("adm_trans", (270, 1210)), w=112 * mm, maxh=115 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 10
A(Paragraph("10. What the reports can tell you", H1))
A(Paragraph("Open <b>Reports</b>, choose the <b>Period</b> (last month, last quarter, last 12 months or since start) and the <b>Area</b> (all areas, or one CHW's Care Group). <b>Print or save as PDF</b> prints the page; <b>Download this table</b> under any table saves it as a CSV file "
            "(a plain table that opens in Excel or Google Sheets). All reports use the CHW's visits and the volunteers' visits together. Lives saved and DALYs averted are always shown to date, because the model needs the whole observation time to give a stable figure.", P))
A(table(["Report", "What it shows"], [
    ["1. Programme summary", "Lives saved and DALYs averted to date, households, and activity in the period: births, registrations, home visits by each tier, sick child checks, children ill at a visit, danger signs found, referrals by outcome, and the reasons families gave for not yet going to the facility."],
    ["Lives saved, measured", "From month 12, and for all areas: the deaths expected among the children on the Register at baseline mortality, minus the deaths recorded, with a 95% interval for chance. A warning appears when fewer than half the expected deaths have been recorded, since each missed death would count as a life saved. The modelled figure stays the main estimate."],
    ["Cost for each life saved", "From month 12, and for all areas: direct costs to date, cost for each life saved and for each DALY averted (3% discount), marked provisional until month 24; from month 24, the same for the last 12 months; and the cost per beneficiary over the last 12 months."],
    ["2. Coverage and practices", "Each indicator for the period, beside the previous period and the baseline. It opens with the population served: caregivers, children under 24 months and, separately, children aged 24 to 59 months seen at a home visit, a group session or a clinic visit in the 6 months to the end of the period, with a note on how many were seen in each way. It also includes first antenatal contact in months 1 to 3, husband or partner at antenatal care, pentavalent 1 and 3 before the first birthday, father or partner at a vaccination visit, and advice or treatment sought for every illness the child had (counselling on ORS and zinc by the CHW or a volunteer counts for diarrhoea; a second line counts the CHW only)."],
    ["3. Mortality", "Deaths in the period by age group, with the suspected cause, the delays found in verbal autopsies and the place of death."],
    ["4. Worker activity", "Visits made as a share of those expected, for each CHW; for each volunteer when one area is chosen."],
    ["Meetings and group sessions", "Care Group meetings recorded and volunteers present, and group sessions held, by Care Group."],
    ["Consent, and visits stopped", "Households by their latest answer (agreed, group sessions only, not now, declined, census only, stopped, resumed), and the reasons given by those who declined or stopped. Each household is counted once."],
    ["Where visits were recorded", "For each worker or Care Group, visits saved at the home, elsewhere, far from the home, entered later or without a reading, and a list of households for spot checks (section 8.2). Supervisor and Administrator only."],
    ["5. Quality of work (QIVC)", "Scores in the period, the steps most often not done, and the workers who need the most support."],
    ["6. Action lists (as of today)", "Households with no home visit in the period, open referrals, zero-dose and under-immunized children, and children with low MUAC."],
    ["7. Monthly report for DHIS2", "One value for each indicator and community unit for a chosen month, as a CSV or JSON file for the DHIS2 Import/Export app. The Administrator first enters the DHIS2 codes in Settings."],
    ["8. KPC survey and home-visit records", "Each KPC round with its 95% confidence interval, beside the figure from home-visit records. A home-visit figure outside the interval is flagged, since it may show under-reporting or over-reporting during home visits."],
    ["Pulse survey", "Answers to each question, by Care Group."],
    ["Phone numbers and messages", "Households still in contact: asked about a phone, numbers recorded (of which shared), no phone, preferred not to give one; agreed to messages (of which general wording only), declined messages."]], [W * .28, W * .72]))
A(Spacer(1, 8))
A(fig("Lives saved measured from deaths recorded, with the example data.", ("meas_card", None), w=110 * mm, maxh=70 * mm))
A(fig("Cost for each life saved, with the example data.", ("cost_card", None), w=110 * mm, maxh=90 * mm))
A(fig("Report 1, Programme summary (upper part).", ("adm_rep", (270, 1560)), w=105 * mm, maxh=125 * mm))
A(fig("The report on consent and visits stopped.", ("adm_rep", (7800, 8510)), w=112 * mm, maxh=95 * mm))
A(fig("The report on phone numbers and messages.", ("adm_rep", (8512, 8950)), w=112 * mm, maxh=80 * mm))
A(Paragraph("<b>How lives saved is calculated.</b> For each intervention the model takes the change in coverage from the baseline to the current level, the share of deaths from the causes the intervention acts on, and its published effect size, in three age bands (0 to 27 days, 1 to 23 months and 24 to 59 months). "
            "It is a simplified form of the Lives Saved Tool method and gives a modelled figure with a range, not a count of deaths prevented. The Model tab shows every input, and values marked \"assumed\" should be replaced with project baseline data.", P))
A(Spacer(1, 8))

# ------------------------------------------------------------------ 11
A(Paragraph("11. Problems and their solutions", H1))
A(table(["Problem", "What to do"], [
    ["The Register does not show a recent change.", "The tablet loads a new version in the background and uses it the next time the Register is opened. With a connection, open it, close it completely, and open it again. The build number is at the bottom of Settings."],
    ["Sign-in fails with a wrong name or PIN.", "Check the sign-in name (it is not the worker's full name) and the PIN. After 5 wrong attempts the account is locked for 15 minutes. The Administrator can set a new PIN under Workers."],
    ["A worker cannot sign in on a new tablet.", "The first sign-in on each tablet needs a connection."],
    ["A child's visit does not ask whether the mother is pregnant again.", "The question starts at the 14-week stage. It is left out when the mother already has a pregnancy on the Register, when it was answered for her in the last 25 days, and when the child's record has no mother linked to it."],
    ["The label Mother says she is pregnant stays on a child's card.", "Her pregnancy is not yet registered. Open the child's record and tap Register her pregnancy (section 4.11). If she is not pregnant after all, answer No at the next visit and the label goes."],
    ["A visit form will not save.", "A question has no answer. Its title turns red. Answer it, or tap None of the above in a list. If a danger sign is present, tap it: the other questions are then put aside."],
    ["A button looks faded, with a dashed border, and does nothing.", "It is switched off because it cannot be used now: for example Text for a family that declined messages. The note beside it says why."],
    ["A number disappears from a box and a range is shown.", "The number was not possible for that question (for example 132 for an arm measurement of 13.2 cm). Enter it again, or use the plus and minus buttons."],
    ["Save does nothing but show a red line.", "The red line names what is missing or not yet answered. Complete it and tap Save again."],
    ["There is no Start visit button on a card.", "No scheduled visit is due yet, or the family has declined or stopped visits. Open the person and use Follow-up visit if a visit is needed now and the family agrees."],
    ["A volunteer's own record shows Start visit, not My own check.", "The Register does not yet know which woman she is. This is recorded when the Administrator records her as the volunteer of her Neighbor Group, choosing her from the list of women (section 7.5). Until then her own record is visited like any other."],
    ["A household shows only a name and a notice that its records are not shown.", "The family declined or stopped visits (section 3.3). Do not visit, weigh or measure. Use Resume visits if the family asks to be visited again."],
    ["The counselling pages appear in English although Kiswahili is chosen.", "The Counselling pages set is switched Off for Kiswahili on the Translations tab, or a line has no translation yet."],
    ["Two workers changed the same record while offline.", "The database keeps the version saved most recently. Visits are separate records and are never overwritten by another worker's visit."],
    ["A tablet is lost or a worker leaves.", "The Administrator sets a new PIN for that worker. The old PIN then cannot sign in, and the lost tablet can no longer send or receive records. Records already stored on the lost tablet can still be opened there with the old PIN while it is offline; the Register cannot erase a tablet remotely."],
    ["The Register asks \"Where are you?\" although the worker is at the home.", "Choose \"I am at the home\". If it happens often at the same house, the house's location in the census may be wrong: tell the Administrator. If it happens at many houses, the tablet's location setting may be off or imprecise."],
    ["The questions on treated nets or malaria testing do not appear.", "The Malaria-endemic area switch is off for this programme (section 9.4)."],
    ["A meeting, a landmark or a translation stays on one tablet.", "The matching server update file has not been run in the database. The Administrator runs the files in server/ in order."],
    ["The example data appears where real data is expected.", "Tap Leave example mode on the yellow bar, then sign in."]], [W * .36, W * .64]))
A(Spacer(1, 10))

# ------------------------------------------------------------------ 12
A(Paragraph("12. Several partners and countries", H1))
A(table(["Level", "Who", "What they see"], [
    ["Programme", "A programme is one partner's work in one country. The <b>programme administrator</b> manages its workers.", "The identified records of that programme only."],
    ["Country", "Each country has its own database. The <b>country administrator</b> (the account made by first-time setup) creates programmes and their administrators.", "The identified records of every programme in that country."],
    ["IGHA", "IGHA staff are to use a separate central database that receives a de-identified copy from each country. It is not yet built, so the IGHA view works with the example data only.", "Every country, without names, villages, locations or free text."]], [W * .14, W * .5, W * .36]))
A(Spacer(1, 6))
A(Paragraph("Each country has its own baseline mortality, baseline coverage and immunization schedule, and every figure for a country is calculated with that country's settings. In the example data, choose <b>IGHA · all countries</b> in the selector: "
            "the <b>Countries</b> tab lists the countries with a box for each, and shows programmes, mortality, and behaviour and coverage indicators with one row for each country.", P))
A(fig("The IGHA view with the example data (upper part).", ("igha", (270, 1680)), w=105 * mm, maxh=115 * mm))
A(Spacer(1, 8))

# ------------------------------------------------------------------ Annex
A(Paragraph("Annex A. Visit schedule", H1))
A(table(["Worker", "Visit", "When"], [
    ["CHW", "Pregnancy visit 1", "At registration of the pregnancy"], ["CHW", "Pregnancy visit 2 (birth plan)", "About 6 weeks before the expected date of delivery"],
    ["CHW", "Newborn day 1-2", "Day 1 or 2 after birth"], ["CHW", "Newborn day 3", "Day 3"], ["CHW", "Newborn day 7", "Day 7"],
    ["CHW", "6 weeks", "Day 42"], ["CHW", "14 weeks", "Day 98"], ["CHW", "6 months", "Day 183"], ["CHW", "9 months", "Day 274"], ["CHW", "18 months", "Day 548"],
    ["Care Group Volunteer", "Home visit", "Once a month to each household, from registration until the child is 24 months old"],
    ["Care Group Volunteer", "Group session", "Once a month with the women of her households"],
    ["CHW", "Care Group meeting", "Twice a month with her volunteers"]], [W * .24, W * .34, W * .42]))
A(Spacer(1, 6))
A(Paragraph("A small baby receives extra visits in the first weeks. Routine visits end at 24 months; a volunteer can ask the CHW to visit a child aged 24 to 59 months. The schedules for each country are shown in Settings.", P))
doc.build(S, onFirstPage=footer, onLaterPages=footer)
print("wrote", OUT, "pages built")
