'use strict';

const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('../../common/config');

const DEFAULT_PATH = path.join(REPO_ROOT, 'config', 'cadence-defaults.json');

function loadCadenceDefaults(filePath = DEFAULT_PATH) {
  if (!fs.existsSync(filePath)) return {};
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return parsed && parsed.defaults && typeof parsed.defaults === 'object' ? parsed.defaults : {};
}

function applyCadenceDefaults(campaigns, defaults = loadCadenceDefaults()) {
  for (const campaign of campaigns || []) {
    if (!campaign.cadence && campaign.campaign_id && defaults[campaign.campaign_id]) {
      campaign.cadence = defaults[campaign.campaign_id];
    }
  }
  return campaigns;
}

module.exports = { DEFAULT_PATH, loadCadenceDefaults, applyCadenceDefaults };
