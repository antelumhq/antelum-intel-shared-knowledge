Updated: 2026-10-02

# Read calls

```bash
curl -s -H "x-antelum-token: $TOKEN" "http://localhost:5050/api/sprint/history?days=7"        # events, newest first
curl -s -H "x-antelum-token: $TOKEN" http://localhost:5050/api/sprint/stats                  # weeks, epics, cycle time, daily counts
curl -s -H "x-antelum-token: $TOKEN" "http://localhost:5050/api/sprint/history?days=3650&task=Y-0005" # one ticket's events: every field change old to new, who, when; gate approvals as field "gate"
curl -s -H "x-antelum-token: $TOKEN" "http://localhost:5050/api/sprint/commits?ticket=Y-0005" # commits that name a ticket, each with its GitHub remote
curl -s -H "x-antelum-token: $TOKEN" "http://localhost:5050/api/sprint/commits?repo=antelum-website" # the commits of one repository, by folder or GitHub name
```

The Progress page on the board (`http://localhost:50000/progress`) shows the same numbers with git activity per repository.
