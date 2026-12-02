# Linux networking lab help

## Start the walkthrough

**Plan sketch • draft for peer review • December 2, 2026**

Your Ubuntu lab VM reaches a known lab service by IP address. Opening the same service by its full hostname fails. Your job is to choose one read-only check and explain what its result tells you.

This guide assumes your lab uses `systemd-resolved`. In a paper or Markdown walkthrough, select the observation on your scenario card. In a real lab, use the full hostname supplied by the instructor. The choices below are sample observations.

| What have you observed? | Follow this card |
|---|---|
| I have only tried opening the service. I haven’t checked the name itself. | [Try a name lookup](#try-a-name-lookup) |
| I tried the lookup. It reported a lookup error for the name. | [Inspect resolver settings](#inspect-resolver-settings) |
| The lookup returned an address, but the service still fails. | [Compare the returned address](#compare-the-returned-address) |
| The command is missing or says it cannot contact the resolver service. | [Check the lab setup](#check-the-lab-setup) |

### Try a name lookup

Run `resolvectl query FULL_HOSTNAME`. Replace `FULL_HOSTNAME` with the full name from the lab sheet. The command asks the VM’s resolver for addresses associated with that name. Record whether you received an address, a lookup error, or a tool/service error. Choose that observation in the [walkthrough](#start-the-walkthrough). [systemd manual, query](https://www.freedesktop.org/software/systemd/man/257/resolvectl.html)

### Inspect resolver settings

Run `resolvectl status`. Find the active lab interface in the output and read its DNS settings alongside the global settings. Compare the listed DNS server with the one in the lab instructions. In your notes, record **matches**, **differs**, or **insufficient information**. A listed server tells you how the resolver is configured. Its reachability still needs a separate check. If you cannot identify the interface or expected server, ask the lab instructor for that detail. [systemd manual, status](https://www.freedesktop.org/software/systemd/man/257/resolvectl.html) · [Ubuntu DNS client configuration](https://ubuntu.com/server/docs/explanation/networking/configuring-networks/#dns-client-configuration)

### Compare the returned address

Compare the returned addresses with the expected address or addresses on the lab sheet. A match shows this resolver produced an expected answer for this name at this time. The answer may be cached. If the expected address appears but the application still fails, record both observations and take them to the application or service troubleshooting step. If the address differs, record the mismatch for the instructor. [RFC 1034, section 5.1](https://datatracker.ietf.org/doc/html/rfc1034#section-5.1)

### Check the lab setup

If the tool is missing or the resolver service is unavailable, ask which resolver the lab image uses. This guide covers Ubuntu VMs with an available `systemd-resolved` service. A tool error is insufficient evidence about the hostname. [systemd manual, description](https://www.freedesktop.org/software/systemd/man/257/resolvectl.html)

[Return to the Plan](README.md#plan)
