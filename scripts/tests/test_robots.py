from scanner import robots

EURAXESS = """
User-agent: *
Allow: /jobs
Disallow: /jobs/*
Disallow: /*?
Disallow: /user/*
"""


def test_euraxess_rules():
    rb = robots.parse(EURAXESS, "ShelfScoutBot")
    assert rb.can_fetch("https://euraxess.ec.europa.eu/jobs")
    assert not rb.can_fetch("https://euraxess.ec.europa.eu/jobs/12345")
    assert not rb.can_fetch("https://euraxess.ec.europa.eu/jobs/search")
    assert not rb.can_fetch("https://euraxess.ec.europa.eu/news?page=2")
    assert rb.can_fetch("https://euraxess.ec.europa.eu/news")


def test_specific_agent_group_and_dollar():
    txt = "User-agent: *\nDisallow: /\n\nUser-agent: ShelfScoutBot\nDisallow: /*.pdf$\nCrawl-delay: 5\n"
    rb = robots.parse(txt, "ShelfScoutBot/1.0")
    assert rb.can_fetch("https://x.org/page")
    assert not rb.can_fetch("https://x.org/a.pdf")
    assert rb.can_fetch("https://x.org/a.pdf?x=1")
    assert rb.crawl_delay == 5


def test_allow_beats_equal_length_disallow_and_empty_disallow():
    rb = robots.parse("User-agent: *\nDisallow: /a\nAllow: /a\n", "bot")
    assert rb.can_fetch("https://x.org/a")
    rb = robots.parse("User-agent: *\nDisallow:\n", "bot")
    assert rb.can_fetch("https://x.org/anything")
