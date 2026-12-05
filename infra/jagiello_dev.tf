# jagiello.dev is a Cloudflare zone. Like the Route53 zone, it is read, never
# created or modified; its DNS records and its redirect rule are managed here.
data "cloudflare_zone" "jagiello_dev" {
  filter = {
    name = "jagiello.dev"
  }
}

# The apex and www have nothing behind them: they are proxied so Cloudflare
# answers them, and the redirect rule below sends both to the site.
# 192.0.2.1 is a documentation address (TEST-NET-1) that is never reached.
resource "cloudflare_dns_record" "jagiello_dev_apex" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "jagiello.dev"
  type    = "A"
  content = "192.0.2.1"
  proxied = true
  ttl     = 1 # automatic
}

resource "cloudflare_dns_record" "jagiello_dev_www" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "www.jagiello.dev"
  type    = "A"
  content = "192.0.2.1"
  proxied = true
  ttl     = 1 # automatic
}

# Project sites on Vercel (crate-labels, gopower-z). Not proxied, so Vercel
# issues their certificates; the targets are under each project's Settings > Domains.
resource "cloudflare_dns_record" "crate" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "crate.jagiello.dev"
  type    = "CNAME"
  content = "0e588bd67ee7438e.vercel-dns-017.com"
  proxied = false
  ttl     = 1 # automatic
}

resource "cloudflare_dns_record" "powerz" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "powerz.jagiello.dev"
  type    = "CNAME"
  content = "738b4da946fc771b.vercel-dns-017.com"
  proxied = false
  ttl     = 1 # automatic
}

# Verifies the sc-domain:jagiello.dev Search Console property. Keep the value,
# quotes included, or the verification is lost.
resource "cloudflare_dns_record" "jagiello_dev_google_verification" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "jagiello.dev"
  type    = "TXT"
  content = "\"google-site-verification=q-muDC-aDy10wZHDeV2MGQc4ztjkrIk5IgUCvlxPmvE\""
  ttl     = 3600
}

# The zone's whole dynamic-redirect phase: a rule added in the dashboard is
# removed by the next apply, so add rules here instead.
resource "cloudflare_ruleset" "jagiello_dev_redirects" {
  zone_id = data.cloudflare_zone.jagiello_dev.id
  name    = "default"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [
    {
      # The existing rule's ref; a new ref would replace the rule.
      ref         = "442d66f2194d44d1a4352fbc7e056db0"
      description = "jagiello.dev to lukasz.jagiello.org"
      expression  = "(http.host in {\"jagiello.dev\" \"www.jagiello.dev\"})"
      action      = "redirect"
      action_parameters = {
        from_value = {
          status_code           = 301
          preserve_query_string = false
          target_url = {
            value = "https://lukasz.jagiello.org/"
          }
        }
      }
      enabled = true
    },
  ]
}

# The records and the rule were made in the dashboard. These adopt them on the
# first plan, and again if the local state is ever lost; once a resource is in
# state, its import block does nothing.
import {
  to = cloudflare_dns_record.jagiello_dev_apex
  id = "a99a4241f6697e6cd4277c9c39e7fdf1/ece2d91b68257a0fc4ade953f54ac967"
}

import {
  to = cloudflare_dns_record.jagiello_dev_www
  id = "a99a4241f6697e6cd4277c9c39e7fdf1/63ccf62777192a0a5fd9c674db04550e"
}

import {
  to = cloudflare_dns_record.crate
  id = "a99a4241f6697e6cd4277c9c39e7fdf1/adb69e5bff6f55d85043045b2dfcbb20"
}

import {
  to = cloudflare_dns_record.powerz
  id = "a99a4241f6697e6cd4277c9c39e7fdf1/8732dc5ceffaee9c482f80b4abadcf53"
}

import {
  to = cloudflare_dns_record.jagiello_dev_google_verification
  id = "a99a4241f6697e6cd4277c9c39e7fdf1/f028eaf16c4dd433d81aadad773e1b66"
}

import {
  to = cloudflare_ruleset.jagiello_dev_redirects
  id = "zones/a99a4241f6697e6cd4277c9c39e7fdf1/4a4767c201974aa394336df260d13452"
}
