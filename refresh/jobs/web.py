"""Polite reading of public pages for collect.py: one pause between two calls to a site, few retries, and a stop when a site says no."""
import collections, json, threading, time, urllib.error, urllib.parse, urllib.request, urllib.robotparser

AGENT = 'job-board-refresh/1.0 (weekly, low volume)'
TOO_MANY = 10   # this many "too many requests" answers stop a source for the whole run


class Stopped(Exception):
    """The source refused, so this run leaves it alone."""


class Source:
    """One site or one job system. Its calls start at least `pause` seconds apart, also when several threads use it."""

    def __init__(self, name, pause=1.0, limit=1200, robots=False):
        self.name, self.pause, self.robots = name, pause, robots
        self.until = time.time() + limit
        self.lock, self.next = threading.Lock(), 0.0
        self.status, self.stopped, self.rules = collections.Counter(), '', {}

    def stop(self, why):
        self.stopped = self.stopped or why
        raise Stopped(why)

    def allowed(self, url):
        """The site's robots.txt. It is read for pages; a documented public API needs no such check."""
        p = urllib.parse.urlsplit(url)
        host = f'{p.scheme}://{p.netloc}'
        if host not in self.rules:
            rp = urllib.robotparser.RobotFileParser()
            code, text = self._open(host + '/robots.txt', None, {})
            rp.parse(text.splitlines() if code == 200 else [])
            self.rules[host] = rp
        return self.rules[host].can_fetch(AGENT, url)

    def _open(self, url, data, headers):
        req = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None, headers={'User-Agent': AGENT, 'Accept': '*/*', **headers})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as err:
            return err.code, ''
        except (OSError, ValueError):
            return 0, ''

    def get(self, url, data=None, headers=None, one_of_many=False):
        """The text of an address, or None. A 401, 403 or 451 stops the source, unless the address is one company of many."""
        if self.stopped: raise Stopped(self.stopped)
        if self.robots and not self.allowed(url): self.stop('robots.txt says no')
        for attempt in range(2):
            if time.time() > self.until: self.stop('the time for this source is over')
            with self.lock:
                wait = self.next - time.time()
                self.next = max(self.next, time.time()) + self.pause
            if wait > 0: time.sleep(wait)
            code, text = self._open(url, data, headers or {})
            self.status[code] += 1
            if code == 200: return text
            if code in (401, 403, 451) and not one_of_many: self.stop(f'refused ({code})')
            if self.status[429] >= TOO_MANY: self.stop('too many requests')
            if self.status[0] >= TOO_MANY and not self.status[200]: self.stop('no answer')
            if code == 429: time.sleep(20)
            elif code: return None
        return None

    def json(self, url, **kw):
        try: return json.loads(self.get(url, **kw) or 'null')
        except json.JSONDecodeError: return None
