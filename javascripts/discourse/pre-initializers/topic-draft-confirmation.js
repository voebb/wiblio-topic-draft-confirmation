import { cancel } from "@ember/runloop";
import { themePrefix } from "virtual:theme";
import { withPluginApi } from "discourse/lib/plugin-api";
import { i18n } from "discourse-i18n";
import TopicDraftModal from "../components/modal/topic-draft";

export default {
  name: "topic-draft-confirmation",
  before: "inject-discourse-objects",

  initialize() {
    withPluginApi((api) => {
      const extension = (Superclass) =>
        class extends Superclass {
          get topicDraftNeedsConfirmation() {
            return (
              this.model?.creatingTopic &&
              this.model.anyDirty &&
              !this.model.disableDrafts
            );
          }

          saveAndCloseComposer() {
            if (this.topicDraftNeedsConfirmation) {
              return this.confirmTopicDraft();
            }
            return super.saveAndCloseComposer(...arguments);
          }

          cancelComposer() {
            if (this.topicDraftNeedsConfirmation) {
              return this.confirmTopicDraft();
            }
            return super.cancelComposer(...arguments);
          }

          confirmTopicDraft() {
            if (this.topicDraftConfirmation) {
              return this.topicDraftConfirmation;
            }

            this.skipAutoSave = true;
            cancel(this._saveDraftDebounce);

            this.topicDraftConfirmation = this.modal
              .show(TopicDraftModal, {
                model: {
                  finish: async (save) => {
                    if (save) {
                      await this._saveDraftPromise;
                      if (!this.model.canSaveDraft) {
                        return i18n(themePrefix("topic_draft.save_failed"));
                      }

                      this._saveDraft();
                      await this._saveDraftPromise;
                      // saveDraft reports failures through draftStatus, not rejection.
                      if (this.model.draftStatus) {
                        return this.model.draftStatus;
                      }
                    } else {
                      await this.destroyDraft();
                    }

                    this.model.clearState();
                    this.close();
                    this.appEvents.trigger("composer:cancelled");
                  },
                },
              })
              .then((result) => result === true)
              .finally(() => {
                this.skipAutoSave = false;
                this.topicDraftConfirmation = null;
              });

            return this.topicDraftConfirmation;
          }
        };

      extension.pluginId = "topic-draft-confirmation";
      api.modifyClass("service:composer", extension);
    });
  },
};
