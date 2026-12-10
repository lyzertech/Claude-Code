export type MeasurementType = 'current' | 'ln_voltage' | 'll_voltage' | 'active_power' | 'energy' | 'frequency';
export interface MeasurementRequest {
    device_names: string[];
    types: MeasurementType[];
    start_time: string;
    end_time: string;
    interval?: string;
}
export declare class MeasurementService {
    private generateCacheKey;
    getMeasurements(request: MeasurementRequest): Promise<any>;
    private formatResponse;
}
export declare const measurementService: MeasurementService;
//# sourceMappingURL=measurementService.d.ts.map