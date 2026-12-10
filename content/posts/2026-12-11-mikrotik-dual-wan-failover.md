---
title: "MikroTik dual-WAN failover, step by step"
date: 2026-12-11
category: Networking
summary: Keep the office online when one internet line drops, with two ISPs and a few RouterOS commands.
cover: ""
featured: false
draft: true
---

> **Draft:** this example post is hidden from the site until you untick "Hide (draft)". Edit it into your own words first.

Most offices in Bangladesh have two internet connections, but many still switch between them by hand when one goes down. With RouterOS you can make the switch automatic.

## What you need

- A MikroTik router with two WAN ports (for example `ether1` and `ether2`)
- Two ISP connections with their gateway addresses

## 1. Add both default routes

Give the main line a lower distance so it is preferred, and turn on gateway checking:

```
/ip route
add dst-address=0.0.0.0/0 gateway=203.0.113.1 distance=1 check-gateway=ping comment="ISP1 main"
add dst-address=0.0.0.0/0 gateway=198.51.100.1 distance=2 comment="ISP2 backup"
```

## 2. Masquerade on both WANs

```
/ip firewall nat
add chain=srcnat out-interface=ether1 action=masquerade
add chain=srcnat out-interface=ether2 action=masquerade
```

## 3. Test it

Unplug the ISP1 cable and watch `/ip route print`. Within about ten seconds the backup route becomes active.

## Going further

`check-gateway` only proves the ISP's gateway answers. To detect a line that is up but has no internet, use recursive routes that ping a public address such as 8.8.8.8 through each ISP.
