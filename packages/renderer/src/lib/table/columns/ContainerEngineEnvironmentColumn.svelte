<!-- Modified in 2026 by the Desktop app for Colima contributors: always show the name of the engine, as the type of Colima is docker. -->
<script lang="ts">
import Label from '/@/lib/ui/Label.svelte';
import ProviderInfoCircle from '/@/lib/ui/ProviderInfoCircle.svelte';
import { providerInfos } from '/@/stores/providers';

interface Props {
  object: {
    engineId: string;
  };
}

let { object }: Props = $props();

const [providerId, connectionName] = $derived(object.engineId.split('.'));

const connection = $derived(
  $providerInfos
    .find(provider => provider.id === providerId)
    ?.containerConnections?.find(({ name }) => name === connectionName),
);

const displayName = $derived(connection?.displayName ?? object.engineId);
</script>

<Label tip={connection?.endpoint?.socketPath} name={displayName}>
  <ProviderInfoCircle type={connection?.type} />
</Label>
