export type ClubRole = 'member' | 'admin'
export type Sex = 'M' | 'F'
export type Surface = 'road' | 'track' | 'trail' | 'cross'
export type RegStatus = 'requested' | 'confirmed' | 'cancelled' | 'finished' | 'dnf' | 'dns'

export interface UserDto {
  id: number
  email: string
  role: ClubRole
  createdAt: string
}

export interface AthleteDto {
  id: number
  userId: number | null
  fullName: string
  birthDate: string
  sex: Sex
  joinedOn: string
  leftOn: string | null
}

export interface MembershipApplicationDto {
  id: number
  fullName: string
  birthDate: string
  sex: Sex
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
}

export type PendingMembershipApplicationDto = MembershipApplicationDto & { email: string }

export interface EventDto {
  id: number
  name: string
  eventDate: string
  location: string
  distanceM: number
  surface: Surface
  elevationGainM: number
  isRecordEligible: boolean
}

export interface RegistrationDto {
  id: number
  eventId: number
  athleteId: number
  status: RegStatus
  bibNumber: string | null
  createdAt: string
}

export type PersonalRegistrationDto = Pick<RegistrationDto, 'id' | 'eventId' | 'status'> &
  Pick<EventDto, 'eventDate' | 'distanceM'> & { eventName: string }

export interface ResultDto {
  id: number
  registrationId: number
  finishTimeSec: number
  placeOverall: number | null
  isVerified: boolean
  createdAt: string
}

export interface LoginDto {
  token: string
  user: UserDto
}

export interface PerformanceDto extends ResultDto {
  athleteId: number
  eventId: number
  fullName: string
  sex: Sex
  eventName: string
  eventDate: string
  distanceM: number
  surface: Surface
}

export interface RosterRowDto extends RegistrationDto {
  fullName: string
  sex: Sex
  resultId: number | null
  finishTimeSec: number | null
  placeOverall: number | null
  isVerified: boolean | null
}

export interface ClubRecordDto {
  id: number
  distanceM: number
  surface: Surface
  sex: Sex
  resultId: number
  recordTimeSec: number
  setOn: string
  isCurrent: boolean
  ratifiedBy: number
  athleteId: number
  eventId: number
  fullName: string
}
