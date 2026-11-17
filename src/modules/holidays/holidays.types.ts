export type HolidayType =
  | 'NATIONAL'
  | 'STATE'
  | 'REGIONAL'
  | 'COMPANY'
  | 'OPTIONAL';

export interface HolidayResponseDto {
  id: string;
  organizationId: string;
  name: string;
  date: Date;
  holidayType: string;
  isOptional: boolean;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateHolidayDto {
  name: string;
  date: string | Date;
  holidayType?: HolidayType;
  isOptional?: boolean;
  description?: string;
}

export interface UpdateHolidayDto {
  name?: string;
  date?: string | Date;
  holidayType?: HolidayType;
  isOptional?: boolean;
  description?: string | null;
}

export interface ListHolidaysQueryDto {
  page?: number;
  limit?: number;
  year?: number;
  holidayType?: HolidayType;
  isOptional?: boolean;
  search?: string;
  sortBy?: 'date' | 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedHolidaysResponseDto {
  items: HolidayResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface HolidayCalendarMonthDto {
  month: number;
  monthName: string;
  holidays: HolidayResponseDto[];
}

export interface HolidayCalendarResponseDto {
  organizationId: string;
  year: number;
  totalHolidays: number;
  mandatoryCount: number;
  optionalCount: number;
  months: HolidayCalendarMonthDto[];
}
