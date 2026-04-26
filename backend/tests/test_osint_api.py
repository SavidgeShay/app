"""
NEXUS-OSINT backend API tests.
Covers: health, investigate, list/get/delete investigations, canada-sources.
"""
import os
import urllib.parse
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://info-gatherer-15.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def sample_target():
    return {
        "full_name": "TEST_John Smith",
        "username": "testjsmith2026",
        "email": "test_john.smith@example.com",
        "phone": "416-555-0199",
        "birth_date": "1990-04-12",
        "birth_hour": 14,
        "birth_minute": 22,
        "birth_second": 5,
        "birth_location": "Toronto, Ontario, Canada",
        "additional_notes": "regression test",
    }


@pytest.fixture(scope="session")
def created_investigation(session, sample_target):
    r = session.post(f"{API}/investigate", json=sample_target, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()


# --- Health ---
def test_root_health(session):
    r = session.get(f"{API}/", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert data.get("service") == "NEXUS-OSINT"
    assert data.get("status") == "online"


# --- Investigate ---
def test_investigate_full_response_shape(created_investigation, sample_target):
    inv = created_investigation
    for key in ["id", "target", "summary", "sherlock_results", "harvester_results",
                "google_dorks", "canada_records", "spiderfoot_findings", "graph",
                "terminal_log", "social_surface", "created_at", "status"]:
        assert key in inv, f"missing key: {key}"
    assert "_id" not in inv
    assert isinstance(inv["id"], str) and len(inv["id"]) > 0
    assert inv["target"]["full_name"] == sample_target["full_name"]
    assert inv["target"]["birth_hour"] == sample_target["birth_hour"]


def test_sherlock_36_platforms(created_investigation):
    sherlock = created_investigation["sherlock_results"]
    assert len(sherlock) == 36, f"expected 36 platforms, got {len(sherlock)}"
    for r in sherlock:
        assert r["status"] in ("FOUND", "NOT_FOUND")
        assert r["url"].startswith("http")
        assert "platform" in r and "category" in r


def test_harvester_results(created_investigation):
    h = created_investigation["harvester_results"]
    assert "emails" in h and isinstance(h["emails"], list)
    assert "subdomains" in h and "hosts" in h
    assert "sources_queried" in h and len(h["sources_queried"]) > 0
    assert len(h["emails"]) >= 1


def test_google_dorks_real_urls(created_investigation, sample_target):
    dorks = created_investigation["google_dorks"]
    assert len(dorks) >= 8
    encoded_name = urllib.parse.quote(f'"{sample_target["full_name"]}"')
    found_name_encoded = False
    for d in dorks:
        assert d["url"].startswith("https://www.google.com/search?q=")
        assert "label" in d and "query" in d
        if encoded_name[:20] in d["url"]:
            found_name_encoded = True
    assert found_name_encoded, "google dork URLs should contain url-encoded target name"


def test_canada_records_15_sources(created_investigation, sample_target):
    rec = created_investigation["canada_records"]
    assert len(rec) == 15, f"expected 15 sources, got {len(rec)}"
    encoded = urllib.parse.quote(sample_target["full_name"])
    canadian_domains = ("canlii.org", "ontario.ca", "canada.ca", "gc.ca", "tps.ca",
                        "opp.ca", "rcmp-grc.gc.ca", "canada411.ca", "start.me",
                        "ontariocourts.ca", "geowarehouse.ca", "fintrac-canafe.canada.ca",
                        "osc.ca", "bac-lac.gc.ca", "ised-isde.canada.ca",
                        "appmybizaccount.gov.on.ca")
    encoded_count = 0
    for r in rec:
        assert r["url"].startswith("https://"), r["url"]
        assert any(dom in r["url"] for dom in canadian_domains), f"non-canadian: {r['url']}"
        for k in ("name", "category", "description", "icon"):
            assert k in r
        if encoded in r["url"]:
            encoded_count += 1
    # most sources have {query} placeholder; expect majority encoded
    assert encoded_count >= 10, f"only {encoded_count} records contain encoded query"


def test_spiderfoot_findings(created_investigation):
    sf = created_investigation["spiderfoot_findings"]
    assert len(sf) >= 5
    for f in sf:
        for k in ("type", "module", "data", "threat_level", "timestamp"):
            assert k in f


def test_graph_nodes_links(created_investigation):
    g = created_investigation["graph"]
    assert "nodes" in g and "links" in g
    assert len(g["nodes"]) >= 3
    ids = {n["id"] for n in g["nodes"]}
    assert "TARGET" in ids
    for l in g["links"]:
        assert "source" in l and "target" in l


def test_terminal_log(created_investigation):
    log = created_investigation["terminal_log"]
    assert len(log) >= 10
    for line in log:
        assert "level" in line and "msg" in line


def test_summary_stats(created_investigation):
    s = created_investigation["summary"]
    for k in ("platforms_scanned", "platforms_found", "emails_inferred",
              "google_dorks", "canada_sources", "spiderfoot_events",
              "graph_nodes", "graph_links", "risk_score"):
        assert k in s
    assert s["platforms_scanned"] == 36
    assert s["canada_sources"] == 15


def test_investigate_empty_body_returns_422_or_400(session):
    r = session.post(f"{API}/investigate", json={}, timeout=15)
    # Pydantic v2 returns 422 for missing required fields (full_name).
    assert r.status_code in (400, 422), r.text


def test_investigate_only_blanks_returns_400(session):
    payload = {"full_name": "", "username": "", "email": ""}
    r = session.post(f"{API}/investigate", json=payload, timeout=15)
    assert r.status_code == 400, r.text
    assert "full_name" in r.text or "Provide" in r.text


# --- List ---
def test_list_investigations_sorted_no_objectid(session, created_investigation):
    r = session.get(f"{API}/investigations", timeout=15)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    assert len(items) >= 1
    for it in items:
        assert "_id" not in it
        assert "id" in it and "created_at" in it
    timestamps = [it["created_at"] for it in items]
    assert timestamps == sorted(timestamps, reverse=True), "should be desc by created_at"


# --- Get by ID ---
def test_get_investigation_by_id(session, created_investigation):
    inv_id = created_investigation["id"]
    r = session.get(f"{API}/investigations/{inv_id}", timeout=15)
    assert r.status_code == 200
    assert r.json()["id"] == inv_id


def test_get_invalid_id_404(session):
    r = session.get(f"{API}/investigations/this-id-does-not-exist-xyz", timeout=15)
    assert r.status_code == 404


# --- Canada sources ---
def test_canada_sources_endpoint(session):
    r = session.get(f"{API}/canada-sources", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert "sources" in data
    assert len(data["sources"]) == 15
    for s in data["sources"]:
        for k in ("name", "category", "description", "url_template", "icon"):
            assert k in s


# --- Delete (run last) ---
def test_zz_delete_investigation(session, sample_target):
    # create a fresh one to delete
    create = session.post(f"{API}/investigate", json={**sample_target, "full_name": "TEST_DeleteMe Inc"}, timeout=30)
    assert create.status_code == 200
    inv_id = create.json()["id"]
    r = session.delete(f"{API}/investigations/{inv_id}", timeout=15)
    assert r.status_code == 200
    assert r.json().get("deleted") is True
    # verify gone
    get = session.get(f"{API}/investigations/{inv_id}", timeout=15)
    assert get.status_code == 404


def test_zz_delete_invalid_id_404(session):
    r = session.delete(f"{API}/investigations/nope-nope-nope", timeout=15)
    assert r.status_code == 404
