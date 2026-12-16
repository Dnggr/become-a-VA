// Ported from netlearning (src/visuals/Terminal.tsx and src/lab/sim.ts).
// A pretend Windows PC: answers ipconfig, ping, tracert and nslookup from a Scenario.
import type { Scenario } from '../types'

export function parseIp(text: string): number | null {
  const parts = text.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return null;
    value = value * 256 + Number(part);
  }
  return value;
}

export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0);

export const ipText = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");

export const maskText = (prefix: number) => ipText(maskOf(prefix));

export const sameNet = (a: number, b: number, prefix: number) => (a & maskOf(prefix)) === (b & maskOf(prefix));

const lookupFailed = (name: string) => [`Ping request could not find host ${name}. Please check the name and try again.`];

function pingLines(s: Scenario, target: string, name?: string): string[] {
  const own = parseIp(s.ip)!;
  const ip = parseIp(target)!;
  const local = sameNet(own, ip, s.prefix);
  const head = `Pinging ${name ? `${name} [${target}]` : target} with 32 bytes of data:`;
  const four = (line: string) => [head, line, line, line, line];
  const stats = (received: number) => ["", `Packets: Sent = 4, Received = ${received}, Lost = ${4 - received} (${(4 - received) * 25}% loss)`];

  if (target === s.ip || target.startsWith("127."))
    return [...four(`Reply from ${target}: bytes=32 time<1ms TTL=128`), ...stats(4)];
  if (!local && !s.gateway) return [head, "PING: transmit failed. General failure.", ...stats(0)];
  if ((local && !s.up.includes(target)) || (!local && !s.up.includes(s.gateway)))
    return [...four(`Reply from ${s.ip}: Destination host unreachable.`), ...stats(0)];
  if (!s.up.includes(target)) return [...four("Request timed out."), ...stats(0)];
  return [...four(`Reply from ${target}: bytes=32 time=${local ? 1 : 18}ms TTL=${local ? 64 : 117}`), ...stats(4)];
}

const RELEASED = "0.0.0.0";

function ipconfigLines(s: Scenario, all: boolean): string[] {
  const lines = ["Windows IP Configuration", "", "Ethernet adapter Ethernet:", ""];
  if (all) lines.push(`   DHCP Enabled. . . . . . . . . . . : ${s.dhcp ? "Yes" : "No"}`);
  if (s.ip !== RELEASED) {
    lines.push(
      s.ip.startsWith("169.254.")
        ? `   Autoconfiguration IPv4 Address. . : ${s.ip}`
        : `   IPv4 Address. . . . . . . . . . . : ${s.ip}`,
      `   Subnet Mask . . . . . . . . . . . : ${maskText(s.prefix)}`,
    );
  }
  lines.push(`   Default Gateway . . . . . . . . . : ${s.gateway}`);
  if (all) lines.push(`   DNS Servers . . . . . . . . . . . : ${s.dns}`);
  return lines;
}

// Commands that change the PC. Everything else only reads it, through run().
export function execute(s: Scenario, input: string): { output: string[]; scenario: Scenario } {
  const [command, arg = ""] = input.trim().toLowerCase().split(/\s+/);
  if (command === "ipconfig" && arg === "/release") {
    const released = { ...s, ip: RELEASED, gateway: "", dns: "", dnsWorks: false };
    return { output: ipconfigLines(released, false), scenario: released };
  }
  if (command === "ipconfig" && arg === "/flushdns")
    return { output: ["Windows IP Configuration", "", "Successfully flushed the DNS Resolver Cache."], scenario: s };
  if (command === "ipconfig" && arg === "/renew") {
    if (!s.afterRenew)
      return {
        output: ["Windows IP Configuration", "", "An error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out."],
        scenario: s,
      };
    const renewed = { ...s.afterRenew, afterRenew: s.afterRenew };
    return { output: ipconfigLines(renewed, false), scenario: renewed };
  }
  return { output: run(s, input), scenario: s };
}

export function run(s: Scenario, input: string): string[] {
  const [command, arg = ""] = input.trim().toLowerCase().split(/\s+/);
  const resolve = (name: string) => (parseIp(name) !== null ? name : s.dnsWorks ? s.names[name] : undefined);

  if (command === "help")
    return ["ipconfig            show this PC's network settings", "ping <target>       test whether a device answers", "tracert <target>    show each router on the way", "nslookup <name>     ask DNS for the address of a name"];

  if (command === "ipconfig") return ipconfigLines(s, arg === "/all");

  if (!arg && ["ping", "tracert", "traceroute", "nslookup"].includes(command)) return [`Usage: ${command} <target>, for example ${command} example.com`];

  if (command === "ping") {
    const target = resolve(arg);
    return target ? pingLines(s, target, target === arg ? undefined : arg) : lookupFailed(arg);
  }

  if (command === "tracert" || command === "traceroute") {
    const target = resolve(arg);
    if (!target) return [`Unable to resolve target system name ${arg}.`];
    const lines = [`Tracing route to ${arg}:`, ""];
    const local = sameNet(parseIp(s.ip)!, parseIp(target)!, s.prefix);
    const lost = (n: number) => `  ${n}     *        *        *     Request timed out.`;
    if (local) lines.push(s.up.includes(target) ? `  1     1 ms     1 ms     1 ms  ${target}` : lost(1));
    else if (!s.up.includes(s.gateway)) lines.push(lost(1), "", "The first hop, your default gateway, never answered.");
    else if (!s.up.includes(target)) lines.push(`  1     1 ms     1 ms     1 ms  ${s.gateway}`, lost(2), lost(3));
    else lines.push(`  1     1 ms     1 ms     1 ms  ${s.gateway}`, "  2    11 ms    12 ms    11 ms  100.64.0.1", `  3    18 ms    17 ms    18 ms  ${target}`, "", "Trace complete.");
    return lines;
  }

  if (command === "nslookup") {
    if (!s.dnsWorks) return ["DNS request timed out.", "    timeout was 2 seconds.", `*** Request to ${s.dns || "the DNS server"} timed-out`];
    if (!s.names[arg]) return [`*** ${s.dns} can't find ${arg}: Non-existent domain`];
    return [`Server:  ${s.dns}`, "", `Name:    ${arg}`, `Address: ${s.names[arg]}`];
  }

  return [`'${command}' is not recognized as a command. Type help to see what you can run.`];
}
