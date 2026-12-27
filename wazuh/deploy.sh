#!/usr/bin/env bash
# Usage: sudo bash wazuh/deploy.sh /path/to/representative-syslog-lines.txt [--restart]
set -eu -o pipefail
root=${WAZUH_HOME:-/var/ossec}
here=$(dirname "$(realpath "$0")")
logs=${1:?Supply representative local log lines for wazuh-logtest}
[[ -s "$logs" && -x "$root/bin/wazuh-analysisd" && -x "$root/bin/wazuh-logtest" ]]
backup=$(mktemp -d); changed=0
rules="$root/etc/rules/mirsad_rules.xml"; decoders="$root/etc/decoders/mirsad_decoders.xml"
restore() {
  code=$?
  if ((code && changed)); then
    for dest in "$rules" "$decoders"; do
      if [[ -f "$backup/${dest##*/}" ]]; then cp -p "$backup/${dest##*/}" "$dest"; else rm -f "$dest"; fi
    done
    printf '%s\n' 'Validation/deployment failed; previous configuration restored.' >&2
  fi
  rm -rf "$backup"
}
trap restore EXIT
for dest in "$rules" "$decoders"; do if [[ -f "$dest" ]]; then cp -p "$dest" "$backup/"; fi; done
changed=1
install -m 0640 -o root -g wazuh "$here/mirsad_rules.xml" "$rules"
install -m 0640 -o root -g wazuh "$here/mirsad_decoders.xml" "$decoders"
"$root/bin/wazuh-analysisd" -t 2>&1 | tee "$backup/check"
"$root/bin/wazuh-logtest" < "$logs" 2>&1 | tee -a "$backup/check"
if grep -Ei 'warning|error|critical:' "$backup/check"; then
  printf '%s\n' 'Manager validation reported warnings or errors. Inspect output above.' >&2; exit 1
fi
if [[ ${2:-} = --restart ]]; then systemctl restart wazuh-manager; else printf '%s\n' 'Files installed and parsed. Review matched rule IDs before restarting wazuh-manager.'; fi
