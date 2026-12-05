/**
 * Transit Hub Types
 *
 * Represents transportation hubs (airports, railway stations, etc.)
 * used for accessibility calculations in the geospatial module.
 */

export interface TransitHub {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  type: 'airport' | 'railway' | 'metro' | 'bus';
  created_at?: Date;
}
