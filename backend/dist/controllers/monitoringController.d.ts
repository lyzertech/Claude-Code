import { FastifyRequest, FastifyReply } from 'fastify';
export declare const monitoringController: {
    getFacilities(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getFacility(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    createFacility(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    updateFacility(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    deleteFacility(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    getDevices(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getDevice(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    getDevicesByFacility(req: FastifyRequest<{
        Params: {
            facilityId: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    createDevice(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    updateDevice(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    deleteDevice(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    searchFacilities(req: FastifyRequest<{
        Querystring: {
            q: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    searchDevices(req: FastifyRequest<{
        Querystring: {
            q: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    scanDevices(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    createMultipleDevices(req: FastifyRequest<{
        Body: any[];
    }>, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=monitoringController.d.ts.map