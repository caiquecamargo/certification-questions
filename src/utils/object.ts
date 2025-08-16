export function stableStringify(obj: Record<string, any>): string {
  // Get all keys and sort them
  const sortedKeys = Object.keys(obj).sort();

  // Create a new object with sorted keys
  const sortedObj = {} as Record<string, any>;
  for (const key of sortedKeys) {
    sortedObj[key] = obj[key];
  }

  // Stringify the sorted object
  return JSON.stringify(sortedObj);
}

export async function hashObject(obj: Record<string, any>): Promise<string> {
  const jsonString = stableStringify(obj);

  const textEncoder = new TextEncoder();
  const data = textEncoder.encode(jsonString);

  const hashBuffer = await crypto.subtle.digest('SHA-256', data);

  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  return hashHex;
}
