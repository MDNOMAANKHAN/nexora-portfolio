/* Nexora project brief builder. Keeps choices local and reuses the existing enquiry form. */
(() => {
  'use strict';

  const init = () => {
    const root = document.querySelector('#project-planner');
    if (!root) return;

    const choices = [...root.querySelectorAll('[data-planner-choice]')];
    const outcomes = [...root.querySelectorAll('[data-planner-outcome]')];
    const stage = root.querySelector('#nx-planner-stage');
    const title = root.querySelector('#nx-planner-title');
    const summary = root.querySelector('#nx-planner-summary');
    const tags = root.querySelector('#nx-planner-tags');
    const useButton = root.querySelector('#nx-planner-use');

    const projectTypes = {
      website: {
        title: 'Business website',
        formValue: 'Business website',
        description: 'A clear, responsive website that explains your offer and gives customers a straightforward way to contact you.'
      },
      application: {
        title: 'Custom web application',
        formValue: 'Custom web application',
        description: 'A purpose-built digital workspace for your customers or team, shaped around the workflow you need to improve.'
      },
      automation: {
        title: 'Business workflow automation',
        formValue: 'Custom web application',
        description: 'A practical way to reduce repetitive admin and connect the steps your team currently handles manually.'
      },
      redesign: {
        title: 'Website redesign',
        formValue: 'Website redesign',
        description: 'A considered refresh of your existing website, with clearer messaging, improved usability and a more confident brand experience.'
      }
    };

    const selectedProject = () => choices.find((choice) => choice.getAttribute('aria-pressed') === 'true')?.dataset.plannerChoice || '';
    const selectedOutcomes = () => outcomes.filter((item) => item.checked).map((item) => item.value);
    const selectedStage = () => stage?.selectedOptions?.[0]?.textContent?.trim() || 'Not specified';

    const render = () => {
      const key = selectedProject();
      const project = projectTypes[key];
      const goals = selectedOutcomes();
      const businessStage = selectedStage();

      if (!project) {
        title.textContent = 'Choose a project type';
        summary.textContent = 'Select the closest starting point. Your brief will update here as you make choices.';
        tags.replaceChildren();
        useButton.disabled = true;
        return;
      }

      title.textContent = project.title;
      const stageLine = businessStage !== 'Not specified' ? ' Business stage: ' + businessStage.toLowerCase() + '.' : '';
      const goalsLine = goals.length ? ' Main priorities: ' + goals.join(', ').toLowerCase() + '.' : ' You can discuss the priorities with the Nexora team.';
      summary.textContent = project.description + stageLine + goalsLine;
      tags.replaceChildren();

      const tagValues = [businessStage !== 'Not specified' ? businessStage : '', ...goals].filter(Boolean);
      tagValues.forEach((value) => {
        const tag = document.createElement('span');
        tag.className = 'nx-planner-tag';
        tag.textContent = value;
        tags.append(tag);
      });
      useButton.disabled = false;
    };

    choices.forEach((choice) => {
      choice.addEventListener('click', () => {
        choices.forEach((item) => item.setAttribute('aria-pressed', String(item === choice)));
        render();
      });
    });
    outcomes.forEach((item) => item.addEventListener('change', render));
    stage?.addEventListener('change', render);

    useButton.addEventListener('click', () => {
      const project = projectTypes[selectedProject()];
      if (!project) return;
      const typeField = document.querySelector('#inquiry-type');
      const detailsField = document.querySelector('#inquiry-details');
      if (!typeField || !detailsField) return;

      typeField.value = project.formValue;
      const brief = [
        'Project brief from the Nexora planner:',
        'Solution: ' + project.title,
        'Business stage: ' + selectedStage(),
        'Priorities: ' + (selectedOutcomes().join(', ') || 'To be discussed')
      ].join('\n');
      if (!detailsField.value.includes('Project brief from the Nexora planner:')) {
        detailsField.value = detailsField.value.trim() ? detailsField.value.trim() + '\n\n' + brief : brief;
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('#contact')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      detailsField.focus({ preventScroll: true });
    });

    render();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
