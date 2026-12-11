// Point a Shelly on the local network at the site: set its outbound websocket to
// <HOME_WS_URL>/device/<DEVICE_TOKEN> and restart it. Run on the same network as the device.
//
//   node scripts/connect_device.mjs <device ip> [--stop-script <id>]
//
// --stop-script also stops a script on the device and turns off its run-on-startup, for retiring
// the old on-device thermostat (it would fight the Worker's). The script is left on the device.
// Devices are assumed to have no password set, which is how these are set up.
process.loadEnvFile(".env");
const [host, flag, scriptId] = process.argv.slice(2);
if (!host || (flag !== undefined && (flag !== "--stop-script" || !/^\d+$/.test(scriptId ?? "")))) {
  throw new Error("usage: node scripts/connect_device.mjs <device ip> [--stop-script <id>]");
}
for (const name of ["HOME_WS_URL", "DEVICE_TOKEN"]) if (!process.env[name]) throw new Error(`${name} is not set in .env`);

async function rpc(method, params = {}) {
  const response = await fetch(`http://${host}/rpc`, { method: "POST", body: JSON.stringify({ id: 1, method, params }), signal: AbortSignal.timeout(15_000) });
  const reply = await response.json();
  if (reply.error) throw new Error(`${method} failed: ${JSON.stringify(reply.error)}`);
  return reply.result;
}

const info = await rpc("Shelly.GetDeviceInfo");
console.log(`Found ${info.id} (${info.app}, firmware ${info.ver})`);
if (flag) {
  const id = Number(scriptId);
  await rpc("Script.Stop", { id });
  await rpc("Script.SetConfig", { id, config: { enable: false } });
  console.log(`Stopped script ${id} and turned off its run-on-startup`);
}
await rpc("Ws.SetConfig", { config: { enable: true, server: `${process.env.HOME_WS_URL}/device/${process.env.DEVICE_TOKEN}`, ssl_ca: "ca.pem" } });
await rpc("Shelly.Reboot");
console.log(`Outbound websocket set to ${process.env.HOME_WS_URL}/device/<token>; the device is restarting and should appear on the home page within a minute`);
