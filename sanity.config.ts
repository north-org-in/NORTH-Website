import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { sanityPublicConfig } from './src/lib/platform/config';
import { schemaTypes } from './src/sanity/schema-types';

const { projectId, dataset } = sanityPublicConfig({
    SANITY_STUDIO_PROJECT_ID: process.env.SANITY_STUDIO_PROJECT_ID,
    SANITY_STUDIO_DATASET: process.env.SANITY_STUDIO_DATASET,
});

export default defineConfig({
  name: 'north', title: 'NORTH Content Studio', projectId, dataset,
  plugins: [structureTool()], schema: { types: schemaTypes },
});
