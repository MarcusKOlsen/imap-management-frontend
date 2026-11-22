// Helper functions used in IssueTestComponent and RoomTestComponent
  export const _checkIfNumber = (value: string): number | undefined =>
    value.trim() === "" ? undefined : Number(value);

  // "" -> null, otherwise the value
  export const _nullableString = (value: string): string | null =>
    value.trim() === "" ? null : value;
  

  export const _nullableNumber = (value: string): number | null =>
    value.trim() === "" ? null : Number(value);