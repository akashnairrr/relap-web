import type { components } from "./api_relap"

type Schemas = components["schemas"]

export type Stint = Schemas["StintOut"]
export type StintIn = Schemas["StintIn"]
export type RaceSummary = Schemas["RaceSummaryOut"]
export type RaceList = Schemas["RaceListOut"]
export type Seasons = Schemas["SeasonsOut"]
export type Driver = Schemas["DriverOut"]
export type RaceDetail = Schemas["RaceDetailOut"]
export type SimResult = Schemas["SimulateOut"]
export type LapRow = Schemas["LapRowOut"]
export type ErrorBody = Schemas["ErrorBody"]
