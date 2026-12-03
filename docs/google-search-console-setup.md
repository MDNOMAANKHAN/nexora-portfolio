# Google Search Console setup and indexing checklist

Property: https://nexoratechnologies.website/
Preferred property type: Domain property if you control the DNS zone; otherwise URL-prefix property for https://nexoratechnologies.website/.

## 1. Add and verify the property
1. Open https://search.google.com/search-console/about and sign in with the Google account that should own Nexora's search data.
2. Add a Domain property for nexoratechnologies.website. This covers HTTP/HTTPS and subdomains.
3. Google will provide a DNS TXT verification value. Add that exact TXT record at the authoritative DNS provider for the domain, then return to Search Console and select Verify.
4. If DNS access is unavailable, add a URL-prefix property and use the HTML tag verification method. Copy the exact meta tag Google provides and place it in the homepage <head>; do not guess or fabricate the verification token.
5. Keep the DNS TXT record or HTML verification tag in place.

## 2. Submit the sitemap
1. In the verified property, open Sitemaps.
2. Submit: https://nexoratechnologies.website/sitemap.xml
3. Check the submitted sitemap status and discovered URL count.

## 3. Inspect canonical URLs
Use URL Inspection for each URL:
- https://nexoratechnologies.website/
- https://nexoratechnologies.website/website-development-hyderabad.html
- https://nexoratechnologies.website/custom-web-application-development.html
- https://nexoratechnologies.website/privacy-policy.html
- https://nexoratechnologies.website/terms-and-conditions.html

For each indexable page, check crawl availability, user-declared canonical, Google-selected canonical, last crawl and indexing status. If eligible and appropriate, request indexing after confirming the live page is correct. A request is not a guarantee of indexing.

## 4. Monitor reports
- Pages: indexed, not indexed and exclusion reasons.
- Performance: queries, pages, countries, devices, clicks, impressions, CTR and average position.
- Core Web Vitals: mobile and desktop URL groups.
- Enhancements: review any structured-data reports Google makes available.

## Current status
- The website source includes canonical URLs, robots directives, sitemap.xml and structured data.
- Search Console ownership and indexing data have not been accessed or verified from this repository.
- Do not publish a verification token in a public issue or commit. Add the token only after the owner supplies it, or verify the Domain property directly in the DNS provider.
