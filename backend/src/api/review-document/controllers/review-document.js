"use strict";
/**
 * review-document controller
 */
Object.defineProperty(exports, "__esModule", { value: true });
const strapi_1 = require("@strapi/strapi");
exports.default = strapi_1.factories.createCoreController('api::review-document.review-document', ({ strapi }) => ({
    async update(ctx) {
        try {
            const requestData = ctx.request.body?.data || ctx.request.body || {};
            const documentStatus = requestData.documentStatus || requestData.status;
            const user = ctx.state.user;
            if (!user) {
                ctx.unauthorized('User must be authenticated');
                return;
            }
            // If status is being changed to approved or rejected, set the review timestamp.
            if (documentStatus === 'approved' || documentStatus === 'rejected') {
                if (!ctx.request.body.data) {
                    ctx.request.body.data = {};
                }
                ctx.request.body.data.reviewedAt = new Date().toISOString();
            }
            const response = await super.update(ctx);
            return response;
        }
        catch (error) {
            ctx.throw(500, `Update failed: ${error.message}`);
        }
    },
}));
