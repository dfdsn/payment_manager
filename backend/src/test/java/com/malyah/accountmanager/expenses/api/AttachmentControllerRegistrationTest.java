package com.malyah.accountmanager.expenses.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import com.malyah.accountmanager.expenses.application.AttachmentUseCase;

/**
 * H09.2 regression: the attachment routes must exist whenever the application has a database (the use case is defined
 * by ExpensesConfiguration under the same condition). The controller used to depend on @ConditionalOnBean, which is
 * evaluated during component scanning, before that configuration adds the bean, so the routes were never registered.
 */
class AttachmentControllerRegistrationTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withBean(AttachmentUseCase.class, () -> mock(AttachmentUseCase.class))
            .withUserConfiguration(AttachmentController.class);

    @Test
    void registersTheRoutesWithADatabase() {
        runner.withPropertyValues("spring.datasource.url=jdbc:postgresql://unused/db")
                .run(context -> assertThat(context).hasNotFailed().hasSingleBean(AttachmentController.class));
    }

    @Test
    void staysOutOfContextsWithoutADatabase() {
        runner.run(context -> assertThat(context).hasNotFailed().doesNotHaveBean(AttachmentController.class));
    }

    @Test
    void doesNotDependOnBeanRegistrationOrder() {
        assertThat(AttachmentController.class
                .isAnnotationPresent(org.springframework.boot.autoconfigure.condition.ConditionalOnBean.class)).isFalse();
    }
}
