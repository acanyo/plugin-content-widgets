package com.xhhao.contentwidgets.theme;

import com.xhhao.contentwidgets.mcp.WidgetManifest;
import com.xhhao.contentwidgets.mcp.WidgetManifestLoader;
import java.util.Properties;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.util.PropertyPlaceholderHelper;
import org.thymeleaf.context.ITemplateContext;
import org.thymeleaf.model.IModel;
import org.thymeleaf.model.IModelFactory;
import org.thymeleaf.processor.element.IElementModelStructureHandler;
import reactor.core.publisher.Mono;
import run.halo.app.plugin.PluginContext;
import run.halo.app.theme.dialect.TemplateHeadProcessor;

@Component
public class ContentWidgetsHeadProcessor implements TemplateHeadProcessor {

    private static final Logger LOG = LoggerFactory.getLogger(ContentWidgetsHeadProcessor.class);

    static final PropertyPlaceholderHelper PROPERTY_PLACEHOLDER_HELPER =
        new PropertyPlaceholderHelper("${", "}");

    static final String FALLBACK_WIDGET_TAGS =
        "xhhao-com-action-button,xhhao-com-admonition,xhhao-com-link-card,xhhao-com-alert,xhhao-com-badge,xhhao-com-button,xhhao-com-tab,xhhao-com-copy,"
            + "xhhao-com-folding,xhhao-com-tip,xhhao-com-blur,xhhao-com-timeline,xhhao-com-quote,"
            + "xhhao-com-chat,xhhao-com-task-list,xhhao-com-key,xhhao-com-card-list,xhhao-com-pdf,"
            + "xhhao-com-bilibili,xhhao-com-pic,xhhao-com-progress,xhhao-com-emoji-clock,"
            + "xhhao-com-status,xhhao-com-annotation,xhhao-com-command-group,xhhao-com-result,"
            + "xhhao-com-reading-time,xhhao-com-compare,xhhao-com-split,xhhao-com-stepper,"
            + "xhhao-com-note,xhhao-com-file-tree,xhhao-com-download-card,"
            + "xhhao-com-image-compare,xhhao-com-repo-card,xhhao-com-review-card,"
            + "xhhao-com-changelog,xhhao-com-audio-card,xhhao-com-video-card,"
            + "xhhao-com-api-card,xhhao-com-countdown,xhhao-com-qr-card";

    private final PluginContext pluginContext;
    private final String widgetTags;

    @Autowired
    public ContentWidgetsHeadProcessor(PluginContext pluginContext) {
        this(pluginContext, resolveWidgetTags(new WidgetManifestLoader()));
    }

    ContentWidgetsHeadProcessor(PluginContext pluginContext, String widgetTags) {
        this.pluginContext = pluginContext;
        this.widgetTags = widgetTags;
    }

    static String resolveWidgetTags(WidgetManifestLoader loader) {
        try {
            var tags = loader.load().widgets().stream()
                .map(WidgetManifest.Widget::tagName)
                .filter(tag -> tag != null && !tag.isBlank())
                .distinct()
                .collect(Collectors.joining(","));
            return tags.isBlank() ? FALLBACK_WIDGET_TAGS : tags;
        } catch (RuntimeException error) {
            LOG.warn("Failed to load widget tags from manifest, using fallback list", error);
            return FALLBACK_WIDGET_TAGS;
        }
    }

    @Override
    public Mono<Void> process(ITemplateContext context, IModel model,
        IElementModelStructureHandler structureHandler) {
        final IModelFactory modelFactory = context.getModelFactory();
        model.add(modelFactory.createText(contentWidgetsAssets()));
        return Mono.empty();
    }

    private String contentWidgetsAssets() {
        final Properties properties = new Properties();
        properties.setProperty("name", pluginContext.getName());
        properties.setProperty("version", pluginContext.getVersion());
        properties.setProperty("widgetTags", widgetTags);

        return PROPERTY_PLACEHOLDER_HELPER.replacePlaceholders("""
            <!-- plugin-content-widgets start -->
            <style id="xhhao-com-widgets-fouc">
            ${widgetTags}{visibility:hidden}
            @media print{${widgetTags}{visibility:visible}}
            </style>
            <noscript><style>${widgetTags}{visibility:visible!important}</style></noscript>
            <script type="module" src="/plugins/${name}/assets/static/content-widgets-loader.js?version=${version}"></script>
            <!-- plugin-content-widgets end -->
            """, properties);
    }
}
