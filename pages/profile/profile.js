const store = require('../../core/store');

Page({
  data: {
    profiles: [],
    currentId: '',
    avatars: store.AVATARS,
    selectedAvatar: store.AVATARS[0],
    newName: ''
  },
  onShow() { this.refresh(); },
  refresh() {
    const cur = store.current();
    this.setData({ profiles: store.profiles(), currentId: cur ? cur.id : '' });
  },
  onInput(e) { this.setData({ newName: e.detail.value }); },
  onPickAvatar(e) { this.setData({ selectedAvatar: e.currentTarget.dataset.avatar }); },
  onCreate() {
    const name = this.data.newName.trim() || '小侦探';
    store.createProfile(name, this.data.selectedAvatar);
    this.setData({ newName: '' });
    this.refresh();
  },
  onSwitch(e) { store.switchProfile(e.currentTarget.dataset.id); this.refresh(); wx.navigateBack(); },
  onDelete(e) { store.deleteProfile(e.currentTarget.dataset.id); this.refresh(); }
});
