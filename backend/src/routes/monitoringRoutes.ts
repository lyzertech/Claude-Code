import { FastifyInstance } from 'fastify';
import { monitoringController } from '../controllers/monitoringController.js';

export async function monitoringRoutes(fastify: FastifyInstance) {
  // Facilities routes
  fastify.get('/facilities', monitoringController.getFacilities);
  fastify.get('/facilities/:id', monitoringController.getFacility);
  fastify.post('/facilities', monitoringController.createFacility);
  fastify.put('/facilities/:id', monitoringController.updateFacility);
  fastify.delete('/facilities/:id', monitoringController.deleteFacility);
  fastify.get('/facilities/search', monitoringController.searchFacilities);

  // Devices routes
  fastify.get('/devices', monitoringController.getDevices);
  fastify.get('/devices/:id', monitoringController.getDevice);
  fastify.post('/devices', monitoringController.createDevice);
  fastify.put('/devices/:id', monitoringController.updateDevice);
  fastify.delete('/devices/:id', monitoringController.deleteDevice);
  fastify.get('/facilities/:facilityId/devices', monitoringController.getDevicesByFacility);
  fastify.get('/devices/search', monitoringController.searchDevices);
  fastify.get('/devices/scan', monitoringController.scanDevices);
  fastify.post('/devices/bulk', monitoringController.createMultipleDevices);
}