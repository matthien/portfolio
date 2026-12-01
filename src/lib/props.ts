/*
 * The Keystatic editor writes an empty value for every prop left blank
 * (pad={[]}, fit=""), where hand-written MDX would leave the prop out.
 * These turn those back into "not set" so components fall back to their
 * defaults.
 */

/** A [phone, tablet, desktop] prop, or undefined unless all three are set. */
export function triple(value: number[] | undefined): [number, number, number] | undefined {
  return value?.length === 3 ? (value as [number, number, number]) : undefined;
}

/** An option prop, or the fallback when it's missing or blank. */
export function option<T extends string>(value: T | '' | undefined, fallback: T): T {
  return value || fallback;
}
