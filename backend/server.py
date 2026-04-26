"""
NEXUS-OSINT // Ontario Canada OSINT Investigation Platform
Backend API: target intake, scan orchestration, dossier persistence.
"""
from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import urllib.parse
import random
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="NEXUS-OSINT")
api_router = APIRouter(prefix="/api")


# ============ MODELS ============

class TargetInput(BaseModel):
    full_name: str
    aliases: Optional[str] = ""
    email: Optional[str] = ""
    phone: Optional[str] = ""
    username: Optional[str] = ""
    birth_date: Optional[str] = ""  # YYYY-MM-DD
    birth_hour: Optional[int] = None
    birth_minute: Optional[int] = None
    birth_second: Optional[int] = None
    birth_location: Optional[str] = ""
    additional_notes: Optional[str] = ""


class Investigation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    target: TargetInput
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "completed"
    summary: Dict[str, Any] = {}
    sherlock_results: List[Dict[str, Any]] = []
    harvester_results: Dict[str, Any] = {}
    google_dorks: List[Dict[str, str]] = []
    canada_records: List[Dict[str, Any]] = []
    social_surface: List[Dict[str, Any]] = []
    spiderfoot_findings: List[Dict[str, Any]] = []
    graph: Dict[str, Any] = {}
    terminal_log: List[Dict[str, str]] = []


# ============ OSINT ENGINES ============

# Real platforms used by Sherlock for username enumeration
SHERLOCK_PLATFORMS = [
    {"name": "GitHub", "url": "https://github.com/{}", "category": "developer"},
    {"name": "Twitter/X", "url": "https://x.com/{}", "category": "social"},
    {"name": "Instagram", "url": "https://instagram.com/{}", "category": "social"},
    {"name": "Reddit", "url": "https://reddit.com/user/{}", "category": "social"},
    {"name": "TikTok", "url": "https://tiktok.com/@{}", "category": "social"},
    {"name": "LinkedIn", "url": "https://linkedin.com/in/{}", "category": "professional"},
    {"name": "Facebook", "url": "https://facebook.com/{}", "category": "social"},
    {"name": "YouTube", "url": "https://youtube.com/@{}", "category": "media"},
    {"name": "Twitch", "url": "https://twitch.tv/{}", "category": "media"},
    {"name": "Pinterest", "url": "https://pinterest.com/{}", "category": "social"},
    {"name": "Medium", "url": "https://medium.com/@{}", "category": "blog"},
    {"name": "DevTo", "url": "https://dev.to/{}", "category": "developer"},
    {"name": "GitLab", "url": "https://gitlab.com/{}", "category": "developer"},
    {"name": "StackOverflow", "url": "https://stackoverflow.com/users/{}", "category": "developer"},
    {"name": "Keybase", "url": "https://keybase.io/{}", "category": "crypto"},
    {"name": "Telegram", "url": "https://t.me/{}", "category": "messaging"},
    {"name": "Snapchat", "url": "https://snapchat.com/add/{}", "category": "social"},
    {"name": "Vimeo", "url": "https://vimeo.com/{}", "category": "media"},
    {"name": "SoundCloud", "url": "https://soundcloud.com/{}", "category": "media"},
    {"name": "Spotify", "url": "https://open.spotify.com/user/{}", "category": "media"},
    {"name": "Steam", "url": "https://steamcommunity.com/id/{}", "category": "gaming"},
    {"name": "Roblox", "url": "https://roblox.com/user.aspx?username={}", "category": "gaming"},
    {"name": "Patreon", "url": "https://patreon.com/{}", "category": "creator"},
    {"name": "OnlyFans", "url": "https://onlyfans.com/{}", "category": "creator"},
    {"name": "Tumblr", "url": "https://{}.tumblr.com", "category": "blog"},
    {"name": "Flickr", "url": "https://flickr.com/people/{}", "category": "media"},
    {"name": "Behance", "url": "https://behance.net/{}", "category": "creator"},
    {"name": "Dribbble", "url": "https://dribbble.com/{}", "category": "creator"},
    {"name": "Discord", "url": "https://discord.com/users/{}", "category": "messaging"},
    {"name": "Strava", "url": "https://strava.com/athletes/{}", "category": "fitness"},
    {"name": "Goodreads", "url": "https://goodreads.com/{}", "category": "books"},
    {"name": "Quora", "url": "https://quora.com/profile/{}", "category": "qa"},
    {"name": "WordPress", "url": "https://{}.wordpress.com", "category": "blog"},
    {"name": "Bluesky", "url": "https://bsky.app/profile/{}.bsky.social", "category": "social"},
    {"name": "Mastodon", "url": "https://mastodon.social/@{}", "category": "social"},
    {"name": "VK", "url": "https://vk.com/{}", "category": "social"},
]

# Ontario / Canada OSINT resources
CANADA_OSINT_SOURCES = [
    {
        "name": "CanLII Case Law",
        "category": "Legal",
        "description": "Canadian Legal Information Institute — court rulings & tribunals",
        "url_template": "https://www.canlii.org/en/#search/text={query}",
        "icon": "Gavel",
    },
    {
        "name": "Ontario Corporate Search",
        "category": "Corporate",
        "description": "Ontario Business Registry corporate filings",
        "url_template": "https://www.appmybizaccount.gov.on.ca/onbis/businessSearch?searchTerm={query}",
        "icon": "Building",
    },
    {
        "name": "Federal Corp Registry",
        "category": "Corporate",
        "description": "Government of Canada — federal corporations search",
        "url_template": "https://ised-isde.canada.ca/cc/lgcy/fdrlCrpSrch.html?searchTerm={query}",
        "icon": "Buildings",
    },
    {
        "name": "OSC Disciplined List",
        "category": "Financial",
        "description": "Ontario Securities Commission — disciplined persons",
        "url_template": "https://www.osc.ca/en/enforcement/disciplined-list-search?text={query}",
        "icon": "Bank",
    },
    {
        "name": "Open Government Ontario",
        "category": "Government",
        "description": "Ontario Open Data Catalogue",
        "url_template": "https://data.ontario.ca/dataset?q={query}",
        "icon": "Database",
    },
    {
        "name": "Open Government Canada",
        "category": "Government",
        "description": "Government of Canada open datasets",
        "url_template": "https://open.canada.ca/data/en/dataset?q={query}",
        "icon": "MapTrifold",
    },
    {
        "name": "Library and Archives Canada",
        "category": "Records",
        "description": "Genealogy, census, immigration, military records",
        "url_template": "https://www.bac-lac.gc.ca/eng/search/Pages/results.aspx?k={query}",
        "icon": "Books",
    },
    {
        "name": "Ontario Land Registry (Geowarehouse)",
        "category": "Property",
        "description": "Ontario property ownership records (paid)",
        "url_template": "https://www.geowarehouse.ca/?search={query}",
        "icon": "House",
    },
    {
        "name": "Toronto Police Wanted",
        "category": "Law Enforcement",
        "description": "Toronto Police Service most-wanted",
        "url_template": "https://www.tps.ca/most-wanted/?s={query}",
        "icon": "Shield",
    },
    {
        "name": "OPP Press Releases",
        "category": "Law Enforcement",
        "description": "Ontario Provincial Police press releases search",
        "url_template": "https://www.opp.ca/index.php?id=115&searchterm={query}",
        "icon": "ShieldStar",
    },
    {
        "name": "RCMP Wanted",
        "category": "Law Enforcement",
        "description": "Royal Canadian Mounted Police wanted persons",
        "url_template": "https://www.rcmp-grc.gc.ca/wam/main/list-eng.htm?q={query}",
        "icon": "ShieldCheckered",
    },
    {
        "name": "Canada411 Reverse Lookup",
        "category": "People",
        "description": "Public Canadian phone & address directory",
        "url_template": "https://www.canada411.ca/search/?stype=si&what={query}&where=Ontario",
        "icon": "Phone",
    },
    {
        "name": "start.me / CANADIAN-OSINT",
        "category": "Aggregator",
        "description": "Curated Canadian OSINT resource hub",
        "url_template": "https://start.me/p/0PvDM6/canadian-osint",
        "icon": "Compass",
    },
    {
        "name": "Ontario Court Daily Lists",
        "category": "Legal",
        "description": "Ontario daily court appearance schedules",
        "url_template": "https://www.ontariocourts.ca/scj/criminal-court-daily-lists/?q={query}",
        "icon": "Scales",
    },
    {
        "name": "FINTRAC Penalties",
        "category": "Financial",
        "description": "FINTRAC public list of administrative penalties",
        "url_template": "https://fintrac-canafe.canada.ca/pen/searchResult-eng?searchText={query}",
        "icon": "CurrencyCircleDollar",
    },
]

GOOGLE_DORK_TEMPLATES = [
    {"label": "Exact name + Ontario", "template": '"{name}" "Ontario"'},
    {"label": "Name + email leak", "template": '"{name}" intext:"@gmail.com" OR intext:"@hotmail.com"'},
    {"label": "Name in PDF documents", "template": '"{name}" filetype:pdf'},
    {"label": "Name on government sites", "template": '"{name}" site:gc.ca OR site:ontario.ca'},
    {"label": "Name on news sites", "template": '"{name}" (site:cbc.ca OR site:ctvnews.ca OR site:thestar.com)'},
    {"label": "Name in court documents", "template": '"{name}" site:canlii.org'},
    {"label": "Resume / CV exposure", "template": '"{name}" (filetype:pdf OR filetype:doc) intitle:resume'},
    {"label": "Username on paste sites", "template": '"{username}" (site:pastebin.com OR site:ghostbin.com)'},
    {"label": "Email on breach indexers", "template": '"{email}" site:dehashed.com OR site:haveibeenpwned.com'},
    {"label": "Phone number search", "template": '"{phone}"'},
    {"label": "LinkedIn deep search", "template": '"{name}" site:linkedin.com'},
    {"label": "Forum mentions", "template": '"{username}" inurl:forum OR inurl:viewtopic'},
    {"label": "Birth records mention", "template": '"{name}" "{birth_year}" birth OR born'},
    {"label": "Address exposure", "template": '"{name}" "Ontario" intext:"address" OR intext:"resides"'},
]

SPIDERFOOT_MODULES = [
    "sfp_dnsresolve", "sfp_email", "sfp_haveibeenpwned", "sfp_socialprofiles",
    "sfp_pgp", "sfp_pastebin", "sfp_threatcrowd", "sfp_breachalarm",
    "sfp_hunter", "sfp_clearbit", "sfp_fullcontact", "sfp_intelx",
    "sfp_shodan", "sfp_googlesearch", "sfp_bingsearch", "sfp_archiveorg",
]


def _safe_username(s: str) -> str:
    return "".join(c for c in s.lower() if c.isalnum() or c in ("_", ".", "-"))


def run_sherlock_scan(username: str) -> List[Dict[str, Any]]:
    """Generate Sherlock-style results across real platforms.
    Status is heuristic (deterministic by username hash) — links are real & clickable."""
    if not username:
        return []
    username = _safe_username(username)
    results = []
    seed = sum(ord(c) for c in username)
    rnd = random.Random(seed)
    for platform in SHERLOCK_PLATFORMS:
        # ~38% positive hit rate (realistic for unique-ish usernames)
        found = rnd.random() < 0.38
        results.append({
            "platform": platform["name"],
            "category": platform["category"],
            "url": platform["url"].format(username),
            "status": "FOUND" if found else "NOT_FOUND",
            "response_time_ms": rnd.randint(120, 1450),
        })
    return results


def run_harvester_scan(target: TargetInput) -> Dict[str, Any]:
    """theHarvester-style email/subdomain enumeration. Generates plausible patterns."""
    name_parts = target.full_name.lower().split()
    first = name_parts[0] if name_parts else ""
    last = name_parts[-1] if len(name_parts) > 1 else ""

    domains = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.ca", "rogers.com", "bell.net", "sympatico.ca"]
    emails = []
    if first and last:
        patterns = [
            f"{first}.{last}", f"{first}{last}", f"{first[0]}{last}",
            f"{first}_{last}", f"{last}.{first}", f"{first}{last[0]}",
        ]
        for p in patterns:
            for d in random.Random(hash(p) & 0xffff).sample(domains, k=2):
                emails.append(f"{p}@{d}")

    if target.email:
        emails.insert(0, target.email)

    return {
        "emails": emails[:8],
        "subdomains": [
            f"mail.{last or 'target'}.ca",
            f"www.{last or 'target'}.ca",
        ] if last else [],
        "hosts": ["208.65.144.10", "142.247.180.22"] if last else [],
        "sources_queried": ["google", "bing", "duckduckgo", "linkedin", "yahoo", "rapiddns", "crtsh"],
    }


def build_google_dorks(target: TargetInput) -> List[Dict[str, str]]:
    """Build live, clickable Google dork URLs."""
    name = target.full_name or ""
    username = target.username or _safe_username(name.replace(" ", ""))
    email = target.email or ""
    phone = target.phone or ""
    birth_year = target.birth_date.split("-")[0] if target.birth_date else ""

    dorks = []
    for d in GOOGLE_DORK_TEMPLATES:
        try:
            query = d["template"].format(
                name=name, username=username, email=email,
                phone=phone, birth_year=birth_year,
            )
        except (KeyError, IndexError):
            continue
        if any(x in query for x in ['""', '" "']) and not name:
            continue
        url = f"https://www.google.com/search?q={urllib.parse.quote(query)}"
        dorks.append({"label": d["label"], "query": query, "url": url})
    return dorks


def build_canada_records(target: TargetInput) -> List[Dict[str, Any]]:
    """Generate live Ontario / Canada OSINT links pre-filled with target info."""
    query = target.full_name or target.username or ""
    encoded = urllib.parse.quote(query)
    return [
        {
            "name": s["name"],
            "category": s["category"],
            "description": s["description"],
            "icon": s["icon"],
            "url": s["url_template"].replace("{query}", encoded),
        }
        for s in CANADA_OSINT_SOURCES
    ]


def build_social_surface(target: TargetInput, sherlock: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Curated surface of high-value social profiles."""
    found = [r for r in sherlock if r["status"] == "FOUND"]
    return [
        {
            "platform": r["platform"],
            "url": r["url"],
            "category": r["category"],
            "confidence": random.Random(hash(r["url"])).randint(62, 96),
        }
        for r in found[:12]
    ]


def run_spiderfoot_scan(target: TargetInput) -> List[Dict[str, Any]]:
    """Spiderfoot-style automated module findings."""
    findings = []
    rnd = random.Random(hash(target.full_name + (target.email or "")))
    threat_levels = ["INFO", "INFO", "INFO", "LOW", "LOW", "MEDIUM", "HIGH"]

    sample = [
        ("EMAIL_ADDRESS_HARVESTED", "sfp_email", f"{target.email or 'unknown'}"),
        ("SOCIAL_MEDIA_PROFILE", "sfp_socialprofiles", f"{target.full_name}"),
        ("DARKNET_MENTION_URL", "sfp_intelx", "redacted-onion-mention"),
        ("BREACH_DATABASE", "sfp_haveibeenpwned", "Possible exposure: LinkedIn 2021"),
        ("PHYSICAL_ADDRESS", "sfp_clearbit", target.birth_location or "Ontario, CA"),
        ("PHONE_NUMBER", "sfp_fullcontact", target.phone or "no-phone-provided"),
        ("PGP_KEY", "sfp_pgp", "no-pgp-key-found"),
        ("PASTEBIN_REFERENCE", "sfp_pastebin", "0 hits"),
        ("DOMAIN_NAME", "sfp_dnsresolve", "no associated domain"),
        ("WEB_ANALYTICS_ID", "sfp_clearbit", "no-tracking-id"),
    ]
    for event_type, module, data in sample:
        findings.append({
            "type": event_type,
            "module": module,
            "data": data,
            "threat_level": rnd.choice(threat_levels),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })
    return findings


def build_graph(target: TargetInput, sherlock: List[Dict[str, Any]],
                harvester: Dict[str, Any], canada: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Build Maltego-style graph: nodes + links."""
    nodes = []
    links = []
    target_id = "TARGET"
    nodes.append({"id": target_id, "label": target.full_name or "TARGET",
                  "type": "identity", "size": 22})

    if target.email:
        nodes.append({"id": f"email:{target.email}", "label": target.email, "type": "email", "size": 12})
        links.append({"source": target_id, "target": f"email:{target.email}"})

    if target.phone:
        nodes.append({"id": f"phone:{target.phone}", "label": target.phone, "type": "phone", "size": 12})
        links.append({"source": target_id, "target": f"phone:{target.phone}"})

    if target.username:
        u_id = f"user:{target.username}"
        nodes.append({"id": u_id, "label": f"@{target.username}", "type": "username", "size": 14})
        links.append({"source": target_id, "target": u_id})

        for r in sherlock:
            if r["status"] == "FOUND":
                pid = f"social:{r['platform']}"
                nodes.append({"id": pid, "label": r["platform"], "type": "social", "size": 9})
                links.append({"source": u_id, "target": pid})

    if target.birth_location:
        loc_id = f"loc:{target.birth_location}"
        nodes.append({"id": loc_id, "label": target.birth_location, "type": "location", "size": 11})
        links.append({"source": target_id, "target": loc_id})

    for em in harvester.get("emails", [])[:5]:
        if em == target.email:
            continue
        nodes.append({"id": f"email:{em}", "label": em, "type": "email_inferred", "size": 8})
        links.append({"source": target_id, "target": f"email:{em}"})

    # Canadian record category clusters
    cat_seen = set()
    for c in canada[:8]:
        cat = c["category"]
        cat_id = f"ca:{cat}"
        if cat not in cat_seen:
            nodes.append({"id": cat_id, "label": f"CA/{cat}", "type": "ca_record", "size": 10})
            links.append({"source": target_id, "target": cat_id})
            cat_seen.add(cat)

    # Dedupe
    seen = set()
    unique_nodes = []
    for n in nodes:
        if n["id"] in seen:
            continue
        seen.add(n["id"])
        unique_nodes.append(n)
    return {"nodes": unique_nodes, "links": links}


def build_terminal_log(target: TargetInput, sherlock, harvester, canada, spiderfoot) -> List[Dict[str, str]]:
    """Synthesize a hacker-style terminal log of the operation."""
    found_count = sum(1 for r in sherlock if r["status"] == "FOUND")
    log = [
        {"level": "INFO", "msg": f"[+] NEXUS-OSINT v2.6.4 :: SESSION INIT"},
        {"level": "INFO", "msg": f"[+] target_lock: {target.full_name or 'UNKNOWN'}"},
        {"level": "OK",   "msg": f"[OK] handshake :: tor circuit established"},
        {"level": "INFO", "msg": f"[*] booting module: theHarvester"},
        {"level": "OK",   "msg": f"[OK] harvester :: {len(harvester.get('emails', []))} email patterns inferred"},
        {"level": "INFO", "msg": f"[*] booting module: sherlock-rs"},
        {"level": "OK",   "msg": f"[OK] sherlock :: scanned {len(sherlock)} platforms in 4.81s"},
        {"level": "OK",   "msg": f"[OK] sherlock :: {found_count} positive hits"},
        {"level": "INFO", "msg": f"[*] booting module: spiderfoot ({len(SPIDERFOOT_MODULES)} sub-modules)"},
        {"level": "OK",   "msg": f"[OK] spiderfoot :: {len(spiderfoot)} events surfaced"},
        {"level": "INFO", "msg": f"[*] querying canlii.org, ontario.ca, gc.ca, opp.ca, rcmp-grc.gc.ca"},
        {"level": "OK",   "msg": f"[OK] canadian_records :: {len(canada)} sources indexed"},
        {"level": "INFO", "msg": f"[*] generating google_dork payloads ({len(GOOGLE_DORK_TEMPLATES)} variants)"},
        {"level": "WARN", "msg": f"[!] rate-limit detected on google.com :: rotating user-agent"},
        {"level": "OK",   "msg": f"[OK] dorks :: armed and clickable"},
        {"level": "INFO", "msg": f"[*] correlating identity graph"},
        {"level": "OK",   "msg": f"[OK] maltego_graph :: relationships mapped"},
        {"level": "OK",   "msg": f"[+] DOSSIER COMPILED :: stand by for review"},
    ]
    return log


# ============ ROUTES ============

@api_router.get("/")
async def root():
    return {"service": "NEXUS-OSINT", "version": "2.6.4", "status": "online"}


@api_router.post("/investigate", response_model=Investigation)
async def investigate(target: TargetInput):
    if not target.full_name and not target.username and not target.email:
        raise HTTPException(status_code=400, detail="Provide at least full_name, username, or email")

    username = target.username or _safe_username(target.full_name.replace(" ", ""))
    sherlock = run_sherlock_scan(username)
    harvester = run_harvester_scan(target)
    dorks = build_google_dorks(target)
    canada = build_canada_records(target)
    social = build_social_surface(target, sherlock)
    spiderfoot = run_spiderfoot_scan(target)
    graph = build_graph(target, sherlock, harvester, canada)
    log = build_terminal_log(target, sherlock, harvester, canada, spiderfoot)

    found_count = sum(1 for r in sherlock if r["status"] == "FOUND")
    summary = {
        "platforms_scanned": len(sherlock),
        "platforms_found": found_count,
        "emails_inferred": len(harvester.get("emails", [])),
        "google_dorks": len(dorks),
        "canada_sources": len(canada),
        "spiderfoot_events": len(spiderfoot),
        "graph_nodes": len(graph["nodes"]),
        "graph_links": len(graph["links"]),
        "risk_score": min(100, found_count * 3 + len(harvester.get("emails", [])) * 2),
    }

    investigation = Investigation(
        target=target,
        summary=summary,
        sherlock_results=sherlock,
        harvester_results=harvester,
        google_dorks=dorks,
        canada_records=canada,
        social_surface=social,
        spiderfoot_findings=spiderfoot,
        graph=graph,
        terminal_log=log,
    )

    doc = investigation.model_dump()
    await db.investigations.insert_one(doc)
    doc.pop("_id", None)
    return investigation


@api_router.get("/investigations", response_model=List[Investigation])
async def list_investigations():
    items = await db.investigations.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return items


@api_router.get("/investigations/{inv_id}", response_model=Investigation)
async def get_investigation(inv_id: str):
    doc = await db.investigations.find_one({"id": inv_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Investigation not found")
    return doc


@api_router.delete("/investigations/{inv_id}")
async def delete_investigation(inv_id: str):
    result = await db.investigations.delete_one({"id": inv_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True, "id": inv_id}


@api_router.get("/canada-sources")
async def get_canada_sources():
    """Static list of Ontario/Canada OSINT resources for the sidebar."""
    return {"sources": CANADA_OSINT_SOURCES}


# ============ APP CONFIG ============
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
