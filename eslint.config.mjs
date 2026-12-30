import { config } from '@n8n/node-cli/eslint';

export default [
	...(Array.isArray(config) ? config : [config]),
	{
		rules: {
			// Both rules ask for new features (exposing the node to AI agents, adding an
			// Operation parameter), which are out of scope for a security update.
			'@n8n/community-nodes/node-usable-as-tool': 'off',
			'@n8n/community-nodes/resource-operation-pattern': 'off',
		},
	},
];
