use crate::assist_writing::Understanding;
use crate::claude::Claude;
use crate::db::Store;
use crate::sync_vault::Syncer;

pub struct Yohaku {
    pub store: Store,
    pub claude: Claude,
    pub understanding: Understanding,
    pub syncer: Syncer,
    pub mcp_token: String,
}
