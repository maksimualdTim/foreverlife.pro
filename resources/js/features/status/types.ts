import { PartnerStatusCode } from '../partner-status/types';

export type StatusRequirement = {
  code: PartnerStatusCode;

  name: string;

  volume: RequirementProgress;

  partners: PartnerRequirementProgress;
};

export type StatusOverview = {
  leftVolume: number;

  rightVolume: number;

  statuses: StatusRequirement[];
};

export type RequirementProgress = {
  current: number;
  required: number;
};

export type StatusPartner = {
  publicId: string;

  firstName: string;
  lastName: string;

  statusCode: PartnerStatusCode;
};

export type PartnerRequirementProgress = {
  current: number;
  required: number;

  items: StatusPartner[];
};

export type StatusState = 'achieved' | 'current' | 'locked';
