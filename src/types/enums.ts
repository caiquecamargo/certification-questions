/* eslint-disable ts/no-redeclare */
export const CertificationTypes = {
  LPI_LINUX_ESSENTIALS: 'lpi-linux-essentials',
} as const;

export type CertificationTypes = (typeof CertificationTypes)[keyof typeof CertificationTypes];
