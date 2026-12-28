/* Shared positions and timing for the door line (world units: 1 unit is about 0.67 m). Used by hk-view, hk-site, hk-ship and hk-ui. */
export const RATE = 1.6;                                  // minutes of shift time per second at normal speed
export const SP = 6.8;                                    // distance between operator zones = distance a door moves in one takt
export const X = [-10.2, -3.4, 3.4, 10.2];                // centres of the four operator zones
export const XF = X[3] + SP / 2;                          // finish line (13.6)
export const RAIL_Y = 6.2, BELT_Z = -0.6;                 // overhead rail height and the line it runs on
export const DOOR_BOTTOM = 1.2, DOOR_H = 2.5, DOOR_W = 2.5;
export const XM = XF + 1.1;                               // unfinished doors leave the rail here and swing back to the set-aside rack
export const SLOTSP = 0.37, RACK_N = 12, RACK_L = 4.8, RACK_W = 2.8, RACK_H = 2.95, DECK = 0.3;
export const XL = 18.6, XR = 22.4;                        // rack being filled (under the end of the rail) and the pick-up position
export const XRAIL_END = XL + 1.6;
export const ZC0 = BELT_Z + ((RACK_N - 1) / 2) * SLOTSP;  // rack centre z when the first slot is under the rail
export const zcOf = (j) => ZC0 - j * SLOTSP;              // rack centre z when slot j is under the rail
export const ZQ = (n) => zcOf(RACK_N - 1) - (RACK_L + 0.4) * n + 0.1; // waiting racks stand in a lane behind the filling rack
export const CAGE = { x: XM, z0: -1.5 };                  // set-aside rack: slot j at z0 - j*SLOTSP, x = XM
export const DOCK = { wall: 28.0, z: 4.7, rear: 28.4, ramp0: 24.4, ramp1: 28.2, deck: 1.0 };
export const PARK = { x: 22.0, z: 6.9, a: 0 };
