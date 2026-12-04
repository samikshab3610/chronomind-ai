"""Rule-based metadata extraction for ChronoMind AI (no LLM needed)."""

import re
from datetime import date

DEFAULT_CATEGORY = "General"
MAX_TAGS = 8

MONTHS = {
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
    "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7,
    "august": 8, "aug": 8, "september": 9, "sept": 9, "sep": 9,
    "october": 10, "oct": 10, "november": 11, "nov": 11,
    "december": 12, "dec": 12,
}

DATE_DMY = re.compile(
    r"\b(\d{1,2})(?:st|nd|rd|th)?\s+(" + "|".join(MONTHS) + r")\b(?:,?\s+(\d{4}))?",
    re.IGNORECASE,
)
DATE_ISO = re.compile(r"\b(\d{4})-(\d{2})-(\d{2})\b")

# (regex, tags to add). Specific rules add extra helpful tags.
TAG_RULES = [
    (r"\bpython\b", ["Python"]),
    (r"\bsql\b", ["SQL"]),
    (r"\bs3\b", ["AWS", "S3", "cloud storage"]),
    (r"\blambda\b", ["AWS", "Lambda"]),
    (r"\bapi gateway\b", ["AWS", "API Gateway"]),
    (r"\baws\b", ["AWS"]),
    (r"\bapi\b", ["API"]),
    (r"\bdatabases?\b", ["database"]),
    (r"\bcloud\b", ["cloud"]),
]

# Checked in this order; first match wins.
CATEGORY_RULES = [
    ("Learning", r"\b(learn\w*|stud(?:y|ied|ying)|course|tutorial|practic\w+|review\w*)\b"),
    ("Health", r"\b(doctor|gym|workout|exercise|yoga|sleep|medicine)\b"),
    ("Travel", r"\b(trip|travel\w*|flight|hotel|vacation|visited)\b"),
    ("Finance", r"\b(paid|salary|budget|invest\w*|bank|rent)\b"),
    ("Social", r"\b(birthday|party|friends?|family|dinner|wedding)\b"),
    ("Work", r"\b(meeting|office|client|deadline|interview|manager)\b"),
]


def _extract_date(text, reference_year):
    """Return an ISO date string (YYYY-MM-DD) or None."""
    match = DATE_ISO.search(text)
    if match:
        try:
            return date(int(match.group(1)), int(match.group(2)), int(match.group(3))).isoformat()
        except ValueError:
            pass

    match = DATE_DMY.search(text)
    if match:
        day = int(match.group(1))
        month = MONTHS[match.group(2).lower()]
        year = int(match.group(3)) if match.group(3) else reference_year
        try:
            return date(year, month, day).isoformat()
        except ValueError:
            return None
    return None


def _pick_category(lowered, tags):
    for category, pattern in CATEGORY_RULES:
        if re.search(pattern, lowered):
            return category
    if tags:
        return "Technology"
    return DEFAULT_CATEGORY


def extract_memory_metadata(text, reference_year=None):
    """Return {"category": str, "tags": [str], "memory_date": str | None}.

    Never raises. On bad input or any error it returns safe defaults.
    If the text gives a day and month but no year, `reference_year`
    (default: the current year) is used.
    """
    default = {"category": DEFAULT_CATEGORY, "tags": [], "memory_date": None}
    try:
        if not isinstance(text, str) or not text.strip():
            return default

        lowered = text.lower()

        tags = []
        for pattern, rule_tags in TAG_RULES:
            if re.search(pattern, lowered):
                for tag in rule_tags:
                    if tag not in tags:
                        tags.append(tag)
        tags = tags[:MAX_TAGS]

        year = reference_year or date.today().year
        return {
            "category": _pick_category(lowered, tags),
            "tags": tags,
            "memory_date": _extract_date(text, year),
        }
    except Exception:
        return default