const collectionUids = [
  "api::blog-post.blog-post",
  "api::project.project",
];

function collectComponents(strapi, collections) {
  const components = new Map();

  function collectFrom(model) {
    for (const attribute of Object.values(model.attributes)) {
      const uids = attribute.type === "dynamiczone"
        ? attribute.components
        : attribute.type === "component" ? [attribute.component] : [];

      for (const uid of uids) {
        if (components.has(uid)) continue;
        const component = strapi.components[uid];
        components.set(uid, component);
        collectFrom(component);
      }
    }
  }

  collections.forEach(collectFrom);
  return [...components.values()];
}

function stackEditFields(configuration, uid) {
  const edit = configuration.layouts?.edit;
  const hideLegacyLinks = uid === "sections.related-links";
  if (!edit || edit.every((row) => row.length === 1 && row[0].size === 12 && (!hideLegacyLinks || row[0].name !== "items"))) {
    return configuration;
  }

  return {
    ...configuration,
    layouts: {
      ...configuration.layouts,
      edit: edit.flat().filter((field) => !hideLegacyLinks || field.name !== "items").map((field) => [{ ...field, size: 12 }]),
    },
  };
}

async function enforceEditLayout(service, models) {
  const managedUids = new Set(models.map(({ uid }) => uid));
  const updateConfiguration = service.updateConfiguration.bind(service);

  service.updateConfiguration = (model, configuration) => updateConfiguration(
    model,
    managedUids.has(model.uid) ? stackEditFields(configuration, model.uid) : configuration,
  );

  // The plugin has synced schema defaults before the application bootstrap runs.
  for (const model of models) {
    const existing = await service.findConfiguration(model);
    const stacked = stackEditFields(existing, model.uid);

    if (stacked !== existing) {
      await updateConfiguration(model, { layouts: stacked.layouts });
    }
  }
}

module.exports = async function configureFullWidthEntryForms(strapi) {
  const contentManager = strapi.plugin("content-manager");
  const collections = collectionUids.map((uid) => strapi.contentType(uid));
  const components = collectComponents(strapi, collections);

  await enforceEditLayout(contentManager.service("content-types"), collections);
  await enforceEditLayout(contentManager.service("components"), components);
};
