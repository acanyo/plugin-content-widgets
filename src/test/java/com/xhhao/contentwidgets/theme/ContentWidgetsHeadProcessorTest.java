package com.xhhao.contentwidgets.theme;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

import com.xhhao.contentwidgets.mcp.WidgetManifestLoader;
import java.util.Arrays;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import run.halo.app.plugin.PluginContext;

class ContentWidgetsHeadProcessorTest {

    @Test
    void resolvesAllWidgetTagsFromGeneratedManifest() {
        var tags = ContentWidgetsHeadProcessor.resolveWidgetTags(new WidgetManifestLoader());
        var tagList = Arrays.asList(tags.split(","));

        assertEquals(42, tagList.size());
        assertTrue(tagList.contains("xhhao-com-alert"));
        assertTrue(tagList.contains("xhhao-com-admonition"));
        assertTrue(tagList.contains("xhhao-com-pdf"));
        assertTrue(tagList.contains("xhhao-com-link-card"));
        assertTrue(tagList.contains("xhhao-com-file-tree"));
        assertTrue(tagList.contains("xhhao-com-download-card"));
        assertTrue(tagList.contains("xhhao-com-image-compare"));
        assertTrue(tagList.contains("xhhao-com-repo-card"));
        assertTrue(tagList.contains("xhhao-com-review-card"));
        assertTrue(tagList.contains("xhhao-com-changelog"));
        assertTrue(tagList.contains("xhhao-com-audio-card"));
        assertTrue(tagList.contains("xhhao-com-video-card"));
        assertTrue(tagList.contains("xhhao-com-api-card"));
        assertTrue(tagList.contains("xhhao-com-countdown"));
        assertTrue(tagList.contains("xhhao-com-qr-card"));
    }

    @Test
    void instantiatesViaSpringConstructorInjection() {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.registerBean(PluginContext.class, () -> mock(PluginContext.class));
            context.register(ContentWidgetsHeadProcessor.class);
            context.refresh();

            assertNotNull(context.getBean(ContentWidgetsHeadProcessor.class));
        }
    }
}
