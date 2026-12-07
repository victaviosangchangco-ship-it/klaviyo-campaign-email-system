'use strict';

const { ApprovalRequired } = require('../../common/errors');

async function verifyDraftAccount({ client, templateClient, verificationClient, expectedAccountId }) {
  for (const connection of new Set([client, templateClient, verificationClient])) {
    if ((await connection.verifyConnectivity()).accountId !== expectedAccountId) {
      throw new ApprovalRequired('Klaviyo account identity does not match ' + expectedAccountId + '. Draft write halted.');
    }
  }
}

module.exports = { verifyDraftAccount };
