#!/usr/bin/env python3
"""Render Hopebridge Ghana UML diagrams in Visual Paradigm style."""

from pathlib import Path

FILL = "#C5E8F5"
FILL_DARK = "#9FD3EA"
STROKE = "#1a1a1a"
WHITE = "#ffffff"
HEAD = "#C5E8F5"
FONT = "Helvetica, Arial, sans-serif"
SW = 1.6

OUT = Path(__file__).resolve().parent


def svg(w, h, body, title=""):
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
  <rect width="{w}" height="{h}" fill="{WHITE}"/>
  {f'<text x="{w/2}" y="28" text-anchor="middle" font-family="{FONT}" font-size="16" font-weight="700" fill="{STROKE}">{title}</text>' if title else ""}
  {body}
</svg>
'''


def esc(t):
    return (
        t.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def text(x, y, t, size=13, anchor="middle", weight="400", fill=STROKE):
    return (
        f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT}" '
        f'font-size="{size}" font-weight="{weight}" fill="{fill}">{esc(t)}</text>'
    )


def actor(x, y, label, head_r=11):
    """Stick figure. (x,y) is the head centre."""
    body_y = y + head_r + 2
    hip = body_y + 28
    parts = [
        f'<circle cx="{x}" cy="{y}" r="{head_r}" fill="{HEAD}" stroke="{STROKE}" stroke-width="{SW}"/>',
        f'<line x1="{x}" y1="{y + head_r}" x2="{x}" y2="{hip}" stroke="{STROKE}" stroke-width="{SW}" stroke-linecap="round"/>',
        f'<line x1="{x - 16}" y1="{body_y + 10}" x2="{x + 16}" y2="{body_y + 10}" stroke="{STROKE}" stroke-width="{SW}" stroke-linecap="round"/>',
        f'<line x1="{x}" y1="{hip}" x2="{x - 12}" y2="{hip + 22}" stroke="{STROKE}" stroke-width="{SW}" stroke-linecap="round"/>',
        f'<line x1="{x}" y1="{hip}" x2="{x + 12}" y2="{hip + 22}" stroke="{STROKE}" stroke-width="{SW}" stroke-linecap="round"/>',
        text(x, hip + 38, label, size=12, weight="600"),
    ]
    return "\n".join(parts), hip + 22  # bottom of feet


def ellipse(cx, cy, rx, ry, label, fill=FILL):
    lines = label.split("\n")
    start = cy - (len(lines) - 1) * 7
    texts = "\n".join(text(cx, start + i * 14, line, size=12) for i, line in enumerate(lines))
    return (
        f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" '
        f'stroke="{STROKE}" stroke-width="{SW}"/>\n{texts}'
    )


def line(x1, y1, x2, y2, dashed=False, width=SW):
    dash = ' stroke-dasharray="7 5"' if dashed else ""
    return (
        f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{STROKE}" '
        f'stroke-width="{width}"{dash}/>'
    )


def arrow(x1, y1, x2, y2, dashed=False, open_head=False):
    """Horizontal-ish arrow with a triangular or open head at (x2,y2)."""
    dash = ' stroke-dasharray="7 5"' if dashed else ""
    dx, dy = x2 - x1, y2 - y1
    length = max((dx * dx + dy * dy) ** 0.5, 1)
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    size = 9
    hx, hy = x2 - ux * size, y2 - uy * size
    if open_head:
        head = (
            f'<line x1="{x2}" y1="{y2}" x2="{hx + px * 5}" y2="{hy + py * 5}" stroke="{STROKE}" stroke-width="{SW}"/>'
            f'<line x1="{x2}" y1="{y2}" x2="{hx - px * 5}" y2="{hy - py * 5}" stroke="{STROKE}" stroke-width="{SW}"/>'
        )
        endx, endy = x2, y2
    else:
        head = (
            f'<polygon points="{x2},{y2} {hx + px * 4.5:.1f},{hy + py * 4.5:.1f} '
            f'{hx - px * 4.5:.1f},{hy - py * 4.5:.1f}" fill="{STROKE}"/>'
        )
        endx, endy = hx, hy
    return (
        f'<line x1="{x1}" y1="{y1}" x2="{endx}" y2="{endy}" stroke="{STROKE}" '
        f'stroke-width="{SW}"{dash}/>{head}'
    )


def rect(x, y, w, h, fill=FILL, rx=0):
    return (
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" '
        f'stroke="{STROKE}" stroke-width="{SW}"/>'
    )


def diamond(cx, cy, w=70, h=48, label=""):
    pts = f"{cx},{cy - h/2} {cx + w/2},{cy} {cx},{cy + h/2} {cx - w/2},{cy}"
    t = text(cx, cy + 4, label, size=11) if label else ""
    return f'<polygon points="{pts}" fill="{FILL}" stroke="{STROKE}" stroke-width="{SW}"/>\n{t}'


def stereo(x, y, kind):
    return text(x, y, f"«{kind}»", size=10, fill="#333333")


# ---------------------------------------------------------------------------
# 1. Use case
# ---------------------------------------------------------------------------
def use_case():
    w, h = 1500, 920
    box = rect(300, 70, 900, 800, fill=FILL)
    title = text(750, 100, "Hopebridge Ghana", size=18, weight="700")
    visitor, _ = actor(120, 180, "Visitor")
    donor, _ = actor(120, 470, "Donor")
    staff, _ = actor(1380, 220, "Healthcare staff")
    admin, _ = actor(1380, 560, "System admin")

    cases = [
        (750, 160, 150, 32, "Read education pages"),
        (750, 230, 155, 32, "Record donor intention"),
        (750, 300, 130, 28, "Accept consent"),
        (750, 370, 130, 32, "Withdraw intention"),
        (750, 445, 125, 32, "Register hospital"),
        (750, 520, 145, 32, "Open anonymised case"),
        (750, 595, 145, 28, "List potential matches"),
        (750, 670, 145, 32, "Review potential match"),
        (750, 750, 155, 32, "Verify donor or hospital"),
        (750, 820, 145, 32, "Read audit log"),
    ]
    extra = ellipse(1080, 670, 130, 28, "Reject preliminary\nmatch")
    extra2 = ellipse(1080, 750, 130, 28, "Configure matching\nfactors")
    ovals = "\n".join(ellipse(cx, cy, rx, ry, lab) for cx, cy, rx, ry, lab in cases)

    assoc = "\n".join(
        [
            line(145, 200, 600, 160),  # visitor -> read
            line(145, 490, 600, 230),  # donor -> record
            line(145, 500, 600, 370),  # donor -> withdraw
            line(1355, 250, 900, 445),  # staff -> register
            line(1355, 260, 900, 520),  # staff -> open case
            line(1355, 270, 900, 670),  # staff -> review
            line(1355, 575, 900, 750),  # admin -> verify
            line(1355, 590, 900, 820),  # admin -> audit
            line(1210, 760, 1355, 590),  # admin -> configure
        ]
    )
    includes = "\n".join(
        [
            arrow(750, 258, 750, 272, dashed=True),
            stereo(820, 272, "include"),
            arrow(750, 548, 750, 567, dashed=True),
            stereo(840, 565, "include"),
            arrow(1080, 642, 900, 660, dashed=True),
            stereo(1020, 640, "extend"),
        ]
    )
    body = "\n".join([box, title, visitor, donor, staff, admin, ovals, extra, extra2, assoc, includes])
    return svg(w, h, body)


# ---------------------------------------------------------------------------
# 2. Sequence: create case
# ---------------------------------------------------------------------------
def seq_create():
    w, h = 1500, 980
    names = [
        (140, "Staff", True),
        (380, "Web client", False),
        (640, "REST API", False),
        (900, "Case service", False),
        (1160, "Matching", False),
        (1400, "Postgres", False),
    ]
    parts = [text(w / 2, 36, "Create case and list potential matches", size=16, weight="700")]
    for x, name, is_actor in names:
        if is_actor:
            fig, _ = actor(x, 80, name)
            parts.append(fig)
            top = 175
        else:
            parts.append(rect(x - 70, 70, 140, 44, fill=FILL, rx=4))
            parts.append(text(x, 97, name, size=12, weight="600"))
            top = 114
        parts.append(line(x, top, x, 940, dashed=True, width=1.2))

    def msg(y, x1, x2, label, dashed=False):
        a = arrow(x1 + (12 if x2 > x1 else -12), y, x2 + (-12 if x2 > x1 else 12), y, dashed=dashed, open_head=dashed)
        t = text((x1 + x2) / 2, y - 8, label, size=11)
        return a + t

    def bar(x, y1, y2):
        return rect(x - 7, y1, 14, y2 - y1, fill=FILL_DARK, rx=1)

    ys = [210, 255, 300, 345, 430, 490, 560, 630, 720, 800, 870]
    parts += [
        bar(380, 210, 880),
        bar(640, 255, 860),
        bar(900, 300, 840),
        bar(1160, 490, 640),
        bar(1400, 345, 800),
        msg(210, 140, 380, "1. Open new case form"),
        msg(255, 380, 640, "2. POST /api/cases"),
        msg(300, 640, 900, "3. createCase(organ, region)"),
        msg(345, 900, 1400, "4. insert DonationCase"),
        msg(390, 1400, 900, "5. case row", dashed=True),
        msg(430, 900, 1400, "6. load verified donors"),
        msg(470, 1400, 900, "7. donor list", dashed=True),
        rect(860, 505, 560, 175, fill="#f4fbfd", rx=2),
        text(880, 525, "loop  [each donor]", size=12, anchor="start", weight="700"),
        msg(555, 900, 1160, "8. evaluatePreliminaryMatch"),
        msg(595, 1160, 900, "9. eligible?", dashed=True),
        rect(880, 615, 530, 90, fill="#eef8fc", rx=2),
        text(900, 635, "alt  [eligible]", size=12, anchor="start", weight="700"),
        msg(670, 900, 1400, "10. insert PotentialMatch"),
        msg(720, 1400, 900, "11. match row", dashed=True),
        msg(800, 900, 380, "12. case ref + match list", dashed=True),
        msg(870, 380, 140, "13. show matches (clinical review required)", dashed=True),
    ]
    return svg(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 3. Sequence: withdraw saga
# ---------------------------------------------------------------------------
def seq_withdraw():
    w, h = 1500, 1020
    names = [
        (130, "Donor", True),
        (360, "Web client", False),
        (600, "REST API", False),
        (860, "Donor service", False),
        (1120, "Postgres", False),
        (1360, "Withdraw saga", False),
    ]
    parts = [text(w / 2, 36, "Withdraw saga", size=16, weight="700")]
    for x, name, is_actor in names:
        if is_actor:
            fig, _ = actor(x, 80, name)
            parts.append(fig)
            top = 175
        else:
            parts.append(rect(x - 75, 70, 150, 44, fill=FILL, rx=4))
            parts.append(text(x, 97, name, size=12, weight="600"))
            top = 114
        parts.append(line(x, top, x, 990, dashed=True, width=1.2))

    def msg(y, x1, x2, label, dashed=False):
        a = arrow(x1 + (12 if x2 > x1 else -12), y, x2 + (-12 if x2 > x1 else 12), y, dashed=dashed, open_head=dashed)
        return a + text((x1 + x2) / 2, y - 8, label, size=11)

    def bar(x, y1, y2):
        return rect(x - 7, y1, 14, y2 - y1, fill=FILL_DARK, rx=1)

    parts += [
        bar(360, 205, 420),
        bar(600, 250, 400),
        bar(860, 295, 950),
        bar(1120, 340, 930),
        bar(1360, 500, 920),
        msg(205, 130, 360, "1. Confirm withdraw"),
        msg(250, 360, 600, "2. POST /api/donors/me/withdraw"),
        msg(295, 600, 860, "3. withdraw()"),
        msg(340, 860, 1120, "4. donor WITHDRAWN + audit + DomainEvent PENDING"),
        msg(385, 1120, 860, "5. commit ok", dashed=True),
        msg(430, 860, 360, "6. 200  (consent already committed)", dashed=True),
        msg(470, 360, 130, "7. Intention withdrawn", dashed=True),
        msg(515, 860, 1360, "8. compensate(event)"),
        rect(820, 545, 620, 280, fill="#f4fbfd", rx=2),
        text(840, 568, "alt", size=12, anchor="start", weight="700"),
        text(880, 590, "[notify succeeds]", size=12, anchor="start"),
        msg(625, 1360, 1120, "9a. supersede open matches"),
        msg(665, 1360, 1120, "10a. notify staff + donor"),
        msg(705, 1360, 1120, "11a. event PROCESSED"),
        line(830, 735, 1425, 735, dashed=True, width=1),
        text(880, 755, "[notify fails]", size=12, anchor="start"),
        msg(790, 1360, 1120, "9b. supersede matches (still done)"),
        msg(830, 1360, 1120, "10b. record lastError, retry later"),
        text(1090, 870, "Consent is not rolled back", size=12, weight="700"),
        msg(930, 1360, 860, "12. saga completed / pending retry", dashed=True),
    ]
    return svg(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 4. Activity: registration to verification
# ---------------------------------------------------------------------------
def activity():
    w, h = 1400, 980
    parts = [text(w / 2, 32, "Donor registration to verification", size=16, weight="700")]
    # swimlanes
    lanes = [(40, "Donor"), (480, "Hopebridge"), (920, "Administrator")]
    for i, (x, name) in enumerate(lanes):
        parts.append(rect(x, 60, 430, 890, fill=WHITE))
        parts.append(rect(x, 60, 430, 40, fill=FILL))
        parts.append(text(x + 215, 86, name, size=14, weight="700"))
        if i < 2:
            parts.append(line(x + 430, 60, x + 430, 950))

    def action(x, y, label, ww=260, hh=48):
        return rect(x - ww / 2, y - hh / 2, ww, hh, fill=FILL, rx=16) + text(x, y + 5, label, size=12)

    # Donor column centre 255, Hopebridge 695, Admin 1135
    parts.append(f'<circle cx="255" cy="140" r="10" fill="{STROKE}"/>')  # start
    parts.append(action(255, 200, "Open /register-donor"))
    parts.append(action(255, 280, "Enter profile, next of kin, organs"))
    parts.append(action(255, 360, "Accept consent statements"))
    parts.append(arrow(255, 150, 255, 176))
    parts.append(arrow(255, 224, 255, 256))
    parts.append(arrow(255, 304, 255, 336))
    parts.append(arrow(255, 384, 255, 430))
    parts.append(action(255, 460, "Submit registration"))
    parts.append(arrow(255, 484, 255, 520))
    parts.append(arrow(255, 530, 695, 530))  # to system
    parts.append(action(695, 530, "Create account AWAITING_VERIFICATION"))
    parts.append(arrow(695, 554, 695, 610))
    parts.append(action(695, 640, "Store consent + preferences"))
    parts.append(arrow(695, 664, 1135, 664))
    parts.append(action(1135, 640, "Review donor record"))
    parts.append(arrow(1135, 664, 1135, 730))
    parts.append(diamond(1135, 780, 90, 56, "Complete?"))
    # yes
    parts.append(arrow(1135, 808, 1135, 860))
    parts.append(action(1135, 900, "Mark VERIFIED_DONOR"))
    parts.append(arrow(1135, 924, 1135, 955))
    parts.append(
        f'<circle cx="1135" cy="968" r="12" fill="none" stroke="{STROKE}" stroke-width="2"/>'
        f'<circle cx="1135" cy="968" r="6" fill="{STROKE}"/>'
    )
    parts.append(arrow(1090, 780, 695, 780))
    parts.append(action(695, 780, "Leave pending"))
    parts.append(arrow(695, 804, 255, 804))
    parts.append(action(255, 804, "Wait, or withdraw"))
    parts.append(diamond(255, 880, 90, 52, "Withdraw?"))
    parts.append(arrow(255, 828, 255, 854))
    parts.append(text(200, 870, "yes", size=11, anchor="end"))
    parts.append(arrow(255, 906, 255, 940))
    parts.append(action(255, 960, "WITHDRAWN (terminal)"))
    parts.append(
        f'<circle cx="140" cy="880" r="12" fill="none" stroke="{STROKE}" stroke-width="2"/>'
        f'<circle cx="140" cy="880" r="6" fill="{STROKE}"/>'
    )
    parts.append(arrow(210, 880, 152, 880))
    parts.append(text(175, 868, "no", size=11))
    parts.append(text(900, 770, "no", size=11))
    parts.append(text(1155, 840, "yes", size=11, anchor="start"))
    return svg(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 5. Component
# ---------------------------------------------------------------------------
def component_icon(x, y):
    return (
        f'<rect x="{x}" y="{y}" width="14" height="8" fill="{WHITE}" stroke="{STROKE}" stroke-width="1.2"/>'
        f'<rect x="{x}" y="{y + 12}" width="14" height="8" fill="{WHITE}" stroke="{STROKE}" stroke-width="1.2"/>'
    )


def component_box(x, y, ww, hh, title, subtitle=""):
    body = rect(x, y, ww, hh, fill=FILL, rx=4)
    icon = component_icon(x + ww - 28, y + 10)
    t = text(x + ww / 2, y + 28, title, size=13, weight="700")
    s = text(x + ww / 2, y + 48, subtitle, size=11) if subtitle else ""
    return body + icon + t + s


def component():
    w, h = 1500, 900
    parts = [text(w / 2, 32, "Component diagram", size=16, weight="700")]
    # packages
    parts.append(rect(40, 60, 280, 800, fill="#f7fbfd"))
    parts.append(text(180, 88, "Presentation", size=13, weight="700"))
    parts.append(rect(360, 60, 520, 800, fill="#f7fbfd"))
    parts.append(text(620, 88, "Application services", size=13, weight="700"))
    parts.append(rect(920, 60, 280, 800, fill="#f7fbfd"))
    parts.append(text(1060, 88, "Domain", size=13, weight="700"))
    parts.append(rect(1240, 60, 220, 800, fill="#f7fbfd"))
    parts.append(text(1350, 88, "Persistence", size=13, weight="700"))

    parts.append(component_box(70, 130, 220, 70, "Web client", "Next.js App Router"))
    parts.append(component_box(70, 240, 220, 70, "REST API", "src/app/api"))
    parts.append(component_box(70, 350, 220, 70, "Middleware", "RBAC / session"))

    services = [
        (400, 130, "auth.service"),
        (660, 130, "donor.service"),
        (400, 230, "organisation.service"),
        (660, 230, "case.service"),
        (400, 330, "match.service"),
        (660, 330, "admin.service"),
        (530, 430, "withdraw.saga"),
    ]
    for x, y, name in services:
        parts.append(component_box(x, y, 220, 64, name))

    parts.append(component_box(950, 150, 220, 70, "state-machine"))
    parts.append(component_box(950, 260, 220, 70, "matching"))
    parts.append(component_box(950, 370, 220, 70, "notify", "in-app only"))
    parts.append(component_box(950, 480, 220, 70, "validations"))

    parts.append(component_box(1265, 180, 170, 70, "Prisma"))
    parts.append(component_box(1265, 300, 170, 80, "Neon Postgres"))
    parts.append(component_box(1265, 430, 170, 70, "DomainEvent", "outbox"))

    def dep(x1, y1, x2, y2):
        return arrow(x1, y1, x2, y2, dashed=True, open_head=True)

    parts += [
        dep(180, 200, 180, 240),
        dep(180, 310, 180, 350),
        dep(290, 275, 400, 162),
        dep(290, 275, 660, 162),
        dep(290, 275, 400, 262),
        dep(290, 275, 660, 262),
        dep(290, 275, 400, 362),
        dep(290, 275, 660, 362),
        dep(640, 494, 770, 462),
        dep(770, 162, 950, 185),
        dep(770, 362, 950, 295),
        dep(750, 462, 950, 405),
        dep(770, 262, 950, 515),
        dep(620, 494, 1265, 215),
        dep(880, 362, 1265, 215),
        dep(1350, 250, 1350, 300),
        dep(1350, 380, 1350, 430),
    ]
    return svg(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 6. Logical ER
# ---------------------------------------------------------------------------
def entity(x, y, name, attrs, ww=200):
    hh = 28 + 18 * len(attrs) + 10
    parts = [rect(x, y, ww, hh, fill=WHITE, rx=2)]
    parts.append(rect(x, y, ww, 28, fill=FILL))
    parts.append(text(x + ww / 2, y + 19, name, size=12, weight="700"))
    for i, (kind, attr) in enumerate(attrs):
        mark = "PK " if kind == "pk" else ("FK " if kind == "fk" else "   ")
        parts.append(text(x + 10, y + 46 + i * 18, f"{mark}{attr}", size=11, anchor="start"))
    return "\n".join(parts), (x, y, ww, hh)


def crow_many(x, y, dx):
    """Crow's foot opening to the right if dx>0 else left, at (x,y)."""
    s = 8 if dx > 0 else -8
    return (
        f'<line x1="{x}" y1="{y}" x2="{x + s}" y2="{y - 7}" stroke="{STROKE}" stroke-width="{SW}"/>'
        f'<line x1="{x}" y1="{y}" x2="{x + s}" y2="{y + 7}" stroke="{STROKE}" stroke-width="{SW}"/>'
        f'<line x1="{x}" y1="{y}" x2="{x + s}" y2="{y}" stroke="{STROKE}" stroke-width="{SW}"/>'
    )


def one_bar(x, y):
    return f'<line x1="{x}" y1="{y - 7}" x2="{x}" y2="{y + 7}" stroke="{STROKE}" stroke-width="{SW}"/>'


def er():
    w, h = 1680, 1100
    parts = [text(w / 2, 28, "Logical entity-relationship diagram", size=16, weight="700")]

    boxes = {}

    def add(key, x, y, name, attrs, ww=200):
        g, box = entity(x, y, name, attrs, ww)
        parts.append(g)
        boxes[key] = box

    add("User", 40, 60, "User", [
        ("pk", "id"),
        ("", "email"),
        ("", "fullName"),
        ("", "role"),
        ("", "status"),
    ])
    add("Donor", 320, 60, "DonorProfile", [
        ("pk", "id"),
        ("fk", "userId"),
        ("fk", "regionId"),
        ("", "registrationRef"),
        ("", "status"),
        ("", "consentStatus"),
    ], 210)
    add("Kin", 620, 60, "NextOfKin", [
        ("pk", "id"),
        ("fk", "donorProfileId"),
        ("", "fullName"),
        ("", "relationship"),
        ("", "phone"),
    ])
    add("Pref", 900, 60, "DonorPreference", [
        ("pk", "id"),
        ("fk", "donorProfileId"),
        ("fk", "organTypeId"),
        ("", "intended"),
    ])
    add("Consent", 1180, 60, "ConsentRecord", [
        ("pk", "id"),
        ("fk", "donorProfileId"),
        ("", "version"),
        ("", "acceptedAt"),
    ])
    add("Organ", 1460, 60, "OrganType", [
        ("pk", "id"),
        ("", "code"),
        ("", "name"),
    ], 170)

    add("Staff", 40, 320, "HealthcareStaff", [
        ("pk", "id"),
        ("fk", "userId"),
        ("fk", "organisationId"),
        ("", "jobTitle"),
    ])
    add("Org", 320, 320, "HealthcareOrganisation", [
        ("pk", "id"),
        ("fk", "regionId"),
        ("", "organisationRef"),
        ("", "name"),
        ("", "verificationStatus"),
    ], 230)
    add("Region", 640, 320, "Region", [
        ("pk", "id"),
        ("", "name"),
        ("", "capital"),
    ], 170)
    add("Case", 900, 300, "DonationCase", [
        ("pk", "id"),
        ("fk", "organisationId"),
        ("fk", "createdByStaffId"),
        ("fk", "organTypeId"),
        ("fk", "regionId"),
        ("", "caseRef"),
        ("", "recipientRef"),
        ("", "status"),
    ], 220)
    add("Match", 1220, 300, "PotentialMatch", [
        ("pk", "id"),
        ("fk", "caseId"),
        ("fk", "donorProfileId"),
        ("fk", "organTypeId"),
        ("fk", "regionId"),
        ("", "matchRef"),
        ("", "status"),
        ("", "score"),
    ], 220)
    add("Review", 1480, 320, "MatchReview", [
        ("pk", "id"),
        ("fk", "matchId"),
        ("fk", "reviewerUserId"),
        ("", "action"),
        ("", "notes"),
    ], 180)

    add("Audit", 40, 560, "AuditLog", [
        ("pk", "id"),
        ("fk", "actorUserId"),
        ("", "action"),
        ("", "resource"),
        ("", "status"),
    ])
    add("Note", 320, 560, "Notification", [
        ("pk", "id"),
        ("fk", "userId"),
        ("", "title"),
        ("", "type"),
        ("", "readAt"),
    ])
    add("Event", 580, 560, "DomainEvent", [
        ("pk", "id"),
        ("", "type"),
        ("", "aggregate"),
        ("", "aggregateId"),
        ("", "status"),
    ], 200)
    add("Config", 860, 560, "SystemConfig", [
        ("pk", "id"),
        ("", "key"),
        ("", "value"),
    ], 180)
    add("Verify", 1120, 560, "VerificationRecord", [
        ("pk", "id"),
        ("fk", "reviewerUserId"),
        ("", "entityType"),
        ("", "entityId"),
        ("", "decision"),
    ], 210)

    def connect(a, b, ay, by, many_at="b"):
        ax, ay0, aw, ah = boxes[a]
        bx, by0, bw, bh = boxes[b]
        x1 = ax + aw
        x2 = bx
        y1 = ay0 + ay
        y2 = by0 + by
        parts.append(line(x1, y1, x2, y2))
        if many_at == "b":
            parts.append(one_bar(x1 + 6, y1))
            parts.append(crow_many(x2, y2, -1))
        elif many_at == "a":
            parts.append(crow_many(x1, y1, 1))
            parts.append(one_bar(x2 - 6, y2))
        else:
            parts.append(one_bar(x1 + 6, y1))
            parts.append(one_bar(x2 - 6, y2))

    connect("User", "Donor", 40, 40, "one")
    connect("Donor", "Kin", 50, 40, "b")
    connect("Donor", "Pref", 70, 40, "b")
    connect("Staff", "Org", 50, 50, "b")
    connect("Org", "Region", 40, 40, "b")
    connect("Org", "Case", 80, 40, "b")
    connect("Case", "Match", 70, 50, "b")
    connect("Match", "Review", 50, 50, "b")

    dx, dy0, dw, dh = boxes["Donor"]
    mx, my0, mw, mh = boxes["Match"]
    parts.append(line(dx + dw / 2, dy0 + dh, mx + 40, my0))
    parts.append(one_bar(dx + dw / 2, dy0 + dh + 6))
    parts.append(crow_many(mx + 40, my0, 1))

    ox, oy, ow, oh = boxes["Organ"]
    px, py, pw, ph = boxes["Pref"]
    parts.append(line(ox, oy + 40, px + pw, py + 50))
    parts.append(crow_many(px + pw, py + 50, 1))
    parts.append(one_bar(ox - 4, oy + 40))

    ux, uy, uw, uh = boxes["User"]
    sx, sy, sw_, sh = boxes["Staff"]
    parts.append(line(ux + 30, uy + uh, sx + 30, sy))
    parts.append(one_bar(ux + 30, uy + uh + 6))
    parts.append(one_bar(sx + 30, sy - 6))

    ax, ay, aw, ah = boxes["Audit"]
    parts.append(line(ux + 80, uy + uh, ax + 80, ay))
    parts.append(one_bar(ux + 80, uy + uh + 6))
    parts.append(crow_many(ax + 80, ay, 1))
    nx, ny, nw, nh = boxes["Note"]
    parts.append(line(ux + uw, uy + 90, nx, ny + 20))
    parts.append(one_bar(ux + uw - 2, uy + 90))
    parts.append(crow_many(nx, ny + 20, -1))

    dox, doy, dow, doh = boxes["Donor"]
    cox, coy, cow, coh = boxes["Consent"]
    parts.append(line(dox + dow, doy + 110, cox, coy + 50))
    parts.append(one_bar(dox + dow + 4, doy + 110))
    parts.append(crow_many(cox, coy + 50, -1))

    parts.append(text(840, 1075, "Crow's foot = one-to-many. Bar = exactly one. PK / FK marked on attributes.", size=12))
    return svg(w, h, "\n".join(parts))


def main():
    files = {
        "usecase.svg": use_case(),
        "sequence-create-case.svg": seq_create(),
        "sequence-withdraw.svg": seq_withdraw(),
        "activity-register.svg": activity(),
        "component.svg": component(),
        "er.svg": er(),
    }
    for name, content in files.items():
        path = OUT / name
        path.write_text(content, encoding="utf-8")
        print("wrote", path)


if __name__ == "__main__":
    main()
